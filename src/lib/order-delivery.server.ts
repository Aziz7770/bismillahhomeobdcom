import type { OrderInput } from "./order-schema";

import { sendMetaEvent } from "./meta-capi.server";
import { ORDER_VALUE_BDT } from "./meta-event-schema";

export type DeliveryResult =
  | { ok: true; trackingAccepted: boolean; orderId: string }
  | { ok: false; error: "not_configured" | "send_failed" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function deliverOrder(data: OrderInput, client: { ip?: string | undefined; ua?: string | undefined }): Promise<DeliveryResult> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const telegramKey = process.env["TELEGRAM_API_KEY"];
  // Self-hosted (e.g. Hostinger): a raw bot token sends straight to Telegram with no Lovable dependency.
  const botToken = process.env["TELEGRAM_BOT_TOKEN"];
  const chatId = process.env["TELEGRAM_GROUP_CHAT_ID"] ?? process.env["TELEGRAM_CHAT_ID"];
  if (!chatId || (!botToken && (!lovableKey || !telegramKey))) {
    console.error("Telegram is not configured");
    return { ok: false, error: "not_configured" };
  }
  const text = [
    data.testEventCode ? "<b>🧪 পরীক্ষামূলক অর্ডার — ডেলিভারি করবেন না</b>" : "<b>🛒 নতুন অর্ডার</b>",
    "পণ্য: হোমিও কম্বো প্যাক × ১ — ৳১৪৫০",
    `নাম: ${esc(data.name)}`,
    `মোবাইল: ${esc(data.phone)}`,
    `জেলা: ${esc(data.district)}`,
    `থানা/উপজেলা: ${esc(data.upazila)}`,
    `ঠিকানা: ${esc(data.address || "—")}`,
    data.note ? `নোট: ${esc(data.note)}` : "",
    "পেমেন্ট: ক্যাশ অন ডেলিভারি",
  ].filter(Boolean).join("\n");
  const res = await fetch(botToken ? `https://api.telegram.org/bot${botToken}/sendMessage` : "https://connector-gateway.lovable.dev/telegram/sendMessage", {
    method: "POST",
    headers: botToken ? { "Content-Type": "application/json" } : { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": telegramKey!, "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
  });
  if (!res.ok) { console.error(`Telegram send failed [${res.status}]`); return { ok: false, error: "send_failed" }; }
  const telegram = (await res.json()) as { ok?: boolean };
  if (telegram.ok !== true) return { ok: false, error: "send_failed" };
  const orderId = data.orderId ?? data.eventId ?? crypto.randomUUID();
  // Purchase goes out only here, after Telegram confirms delivery, so a failed order is never counted.
  const trackingAccepted = await sendMetaEvent({ eventName: "Purchase", eventId: orderId, sourceUrl: data.sourceUrl, fbp: data.fbp, fbc: data.fbc, externalId: data.externalId, phone: data.phone, value: ORDER_VALUE_BDT, testEventCode: data.testEventCode }, client);
  return { ok: true, trackingAccepted, orderId };
}
