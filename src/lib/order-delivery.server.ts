import type { OrderInput } from "./order-schema";
import type { MetaClient } from "./meta-policy";

import { sendMetaEvent } from "./meta-capi.server";
import { ORDER_VALUE_BDT } from "./meta-event-schema";
import { oncePerOrder } from "./order-idempotency.server";
import { appendFile, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
async function saveOrderBackup(line: string): Promise<boolean> {
  try {
    const dir = process.env["ORDERS_DIR"] ?? join(homedir(), "orders-backup");
    await mkdir(dir, { recursive: true });
    await appendFile(join(dir, "orders.log"), line + "\n");
    return true;
  } catch {
    console.error("Order backup failed");
    return false;
  }
}

// Cross-process duplicate guard. The in-memory guard in order-idempotency does not help when the host runs
// more than one worker or restarts: the same order ID could then reach Telegram twice. A claim file per order ID,
// created atomically ("wx"), lets only one worker deliver it. A claim that was never completed (the worker died
// mid-send) goes stale after a minute so the customer's retry is delivered. If the claim cannot be handled for any
// other reason, delivery goes ahead anyway: a duplicate message is better than a lost order.
const CLAIM_STALE_MS = 60 * 1000;
const claimPath = (orderId: string) =>
  join(
    process.env["ORDERS_DIR"] ?? join(homedir(), "orders-backup"),
    "claims",
    orderId.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 100),
  );
async function claimOrder(orderId: string): Promise<"claimed" | "duplicate" | "unavailable"> {
  if (process.env["VITEST"]) return "unavailable";
  try {
    const path = claimPath(orderId);
    await mkdir(join(path, ".."), { recursive: true });
    try {
      await writeFile(path, String(Date.now()), { flag: "wx" });
      return "claimed";
    } catch (error) {
      if ((error as { code?: string }).code !== "EEXIST") return "unavailable";
    }
    const existing = (await readFile(path, "utf8")).trim();
    if (existing === "done") return "duplicate";
    if (Date.now() - Number(existing) < CLAIM_STALE_MS) return "duplicate";
    await writeFile(path, String(Date.now()));
    return "claimed";
  } catch {
    return "unavailable";
  }
}
async function finishOrderClaim(orderId: string, delivered: boolean): Promise<void> {
  try {
    if (delivered) await writeFile(claimPath(orderId), "done");
    else await unlink(claimPath(orderId));
  } catch {
    /* the claim is only a best-effort guard */
  }
}

export type DeliveryResult =
  { ok: true; trackingAccepted: boolean; orderId: string } | { ok: false; error: "not_configured" | "send_failed" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// A hung Telegram request must not hold the checkout open forever, and a lost response
// must not be replayed as a second order — the order-ID guard above makes a retry safe.
const TELEGRAM_TIMEOUT_MS = 8000;
const TELEGRAM_ATTEMPTS = 2;
const RETRY_DELAY_MS = 400;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function sendToTelegram(
  text: string,
  botToken: string | undefined,
  chatId: string,
  lovableKey: string | undefined,
  telegramKey: string,
): Promise<boolean> {
  const url = "https://api.telegram.org/bot" + botToken + "/sendMessage";
  const headers = { "Content-Type": "application/json" };

  for (let attempt = 1; attempt <= TELEGRAM_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
        signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
      });
      if (!res.ok) {
        console.error("Telegram send failed", res.status, (await res.text()).slice(0, 200));
        // Only a transient refusal is worth a second try; a rejected request never succeeds.
        if (attempt < TELEGRAM_ATTEMPTS && (res.status === 429 || res.status >= 500)) {
          await sleep(RETRY_DELAY_MS * attempt);
          continue;
        }
        return false;
      }
      const telegram = (await res.json()) as { ok?: boolean };
      if (telegram.ok !== true) {
        console.error("Telegram rejected the message");
        return false;
      }
      return true;
    } catch (error) {
      console.error(`Telegram send failed on attempt ${attempt}`);
      // A timed-out request may already have been delivered; sending it again would post the order twice.
      const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
      if (!timedOut && attempt < TELEGRAM_ATTEMPTS) {
        await sleep(RETRY_DELAY_MS * attempt);
        continue;
      }
      return false;
    }
  }
  return false;
}

// If the order cannot reach Telegram, tell the owner (at most once per 10 minutes) that orders are being disrupted.
let lastFailureAlertAt = 0;
const FAILURE_ALERT_COOLDOWN_MS = 10 * 60 * 1000;
async function sendFailureAlert(botToken: string, chatId: string): Promise<void> {
  const now = Date.now();
  if (now - lastFailureAlertAt < FAILURE_ALERT_COOLDOWN_MS) return;
  lastFailureAlertAt = now;
  try {
    await fetch("https://api.telegram.org/bot" + botToken + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: "⚠️ এখন অর্ডারের সমস্যা হচ্ছে, অর্ডার টেলিগ্রামে আসছে না। ক্রেতারা WhatsApp-এ অর্ডার পাঠাতে পারেন, সেখানে নজর রাখুন।",
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    console.error("Failure alert could not be sent");
  }
}

export async function deliverOrder(data: OrderInput, client: MetaClient): Promise<DeliveryResult> {
  const orderId = data.orderId ?? data.eventId ?? crypto.randomUUID();
  return oncePerOrder(orderId, async () => {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const telegramKey = process.env["TELEGRAM_API_KEY"];
    // Self-hosted (e.g. Hostinger): a raw bot token sends straight to Telegram with no Lovable dependency.
    const botToken = process.env["TELEGRAM_BOT_TOKEN"];
    const chatId = process.env["TELEGRAM_GROUP_CHAT_ID"] ?? process.env["TELEGRAM_CHAT_ID"];
    if (!chatId || !botToken) {
      console.error("Telegram is not configured");
      return { ok: false, error: "not_configured" };
    }
    const text = [
      data.testEventCode ? "<b>🧪 পরীক্ষামূলক অর্ডার — ডেলিভারি করবেন না</b>" : "<b>🛒 নতুন অর্ডার</b>",
      "পণ্য: হোমিও কম্বো প্যাক × ১ — ৳১২০০",
      `নাম: ${esc(data.name)}`,
      `মোবাইল: ${esc(data.phone)}`,
      `জেলা: ${esc(data.district)}`,
      `থানা/উপজেলা: ${esc(data.upazila)}`,
      `ঠিকানা: ${esc(data.address || "—")}`,
      data.note ? `নোট: ${esc(data.note)}` : "",
      "পেমেন্ট: ক্যাশ অন ডেলিভারি",
    ]
      .filter(Boolean)
      .join("\n");
    const claim = await claimOrder(orderId);
    if (claim === "duplicate") return { ok: true, trackingAccepted: false, orderId };
    const saved = await saveOrderBackup(
      JSON.stringify({
        at: new Date().toISOString(),
        orderId,
        name: data.name,
        phone: data.phone,
        district: data.district,
        upazila: data.upazila,
        address: data.address,
        note: data.note,
      }),
    );
    if (!(await sendToTelegram(text, botToken, chatId, lovableKey, telegramKey!))) {
      // A local backup file is not a delivery: the customer must not see a confirmed order the owner never received.
      if (!saved) console.error("Order backup also failed — the order is not recoverable");
      await sendFailureAlert(botToken, chatId);
      if (claim === "claimed") await finishOrderClaim(orderId, false);
      return { ok: false, error: "send_failed" };
    }

    if (claim === "claimed") await finishOrderClaim(orderId, true);
    // Purchase goes out only here, after Telegram confirms delivery, so a failed order is never counted.
    const trackingAccepted = await sendMetaEvent(
      {
        eventName: "Purchase",
        eventId: orderId,
        sourceUrl: data.sourceUrl,
        fbp: data.fbp,
        fbc: data.fbc,
        value: ORDER_VALUE_BDT,
        testEventCode: data.testEventCode,
        customer: { name: data.name, phone: data.phone, district: data.district, upazila: data.upazila },
      },
      client,
    );
    return { ok: true, trackingAccepted, orderId };
  });
}
