import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const orderSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^01[3-9]\d{8}$/),
  district: z.string().trim().min(2).max(40),
  upazila: z.string().trim().min(2).max(60),
  address: z.string().trim().min(5).max(300),
  note: z.string().trim().max(300).optional().default(""),
});

export type OrderInput = z.infer<typeof orderSchema>;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => orderSchema.parse(data))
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
    return { ok: true as const };
  });
