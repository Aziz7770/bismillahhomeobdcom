import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";

const orderSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^01[3-9]\d{8}$/),
  district: z.string().trim().min(2).max(40),
  upazila: z.string().trim().min(2).max(60),
  address: z.string().trim().min(5).max(300),
  note: z.string().trim().max(300).optional().default(""),
  eventId: z.string().trim().max(64).optional(),
  fbp: z.string().trim().max(200).optional(),
  fbc: z.string().trim().max(200).optional(),
  sourceUrl: z.string().trim().max(500).optional(),
});

// Only dataset "combo set". Order value is the fixed combo price.
const META_DATASET_ID = "2295398234343731";
const ORDER_VALUE_BDT = 1450;

async function sha256(v: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sendMetaPurchase(data: z.infer<typeof orderSchema>) {
  const token = process.env["META_CAPI_ACCESS_TOKEN"];
  if (!token || !data.eventId) return;
  const ip = getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
  const ua = getRequestHeader("user-agent");
  const event = {
    event_name: "Purchase",
    event_time: Math.floor(Date.now() / 1000),
    event_id: data.eventId,
    action_source: "website",
    event_source_url: data.sourceUrl,
    user_data: {
      ph: [await sha256("88" + data.phone)],
      country: [await sha256("bd")],
      ...(ip ? { client_ip_address: ip } : {}),
      ...(ua ? { client_user_agent: ua } : {}),
      ...(data.fbp ? { fbp: data.fbp } : {}),
      ...(data.fbc ? { fbc: data.fbc } : {}),
    },
    custom_data: { currency: "BDT", value: ORDER_VALUE_BDT },
  };
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${META_DATASET_ID}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [event] }),
    });
    if (!res.ok) console.error(`Meta CAPI failed [${res.status}]: ${await res.text()}`);
  } catch (e) {
    console.error("Meta CAPI error", e);
  }
}

export type OrderInput = z.infer<typeof orderSchema>;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const submitOrder = createServerFn({ method: "POST" })
  .validator((data: unknown) => orderSchema.parse(data))
  .handler(async ({ data }) => {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const telegramKey = process.env["TELEGRAM_API_KEY"];
    const chatId = process.env["TELEGRAM_CHAT_ID"];
    if (!lovableKey || !telegramKey || !chatId) {
      console.error("Telegram is not configured");
      return { ok: false as const, error: "not_configured" };
    }
    const text = [
      "<b>🛒 নতুন অর্ডার</b>",
      "পণ্য: হোমিও কম্বো প্যাক × ১ — ৳১৪৫০",
      `নাম: ${esc(data.name)}`,
      `মোবাইল: ${esc(data.phone)}`,
      `জেলা: ${esc(data.district)}`,
      `থানা/উপজেলা: ${esc(data.upazila)}`,
      `ঠিকানা: ${esc(data.address)}`,
      data.note ? `নোট: ${esc(data.note)}` : "",
      "পেমেন্ট: ক্যাশ অন ডেলিভারি",
    ].filter(Boolean).join("\n");
    const res = await fetch("https://connector-gateway.lovable.dev/telegram/sendMessage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": telegramKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
    });
    if (!res.ok) {
      console.error(`Telegram send failed [${res.status}]: ${await res.text()}`);
      return { ok: false as const, error: "send_failed" };
    }
    await sendMetaPurchase(data);
    return { ok: true as const };
  });
