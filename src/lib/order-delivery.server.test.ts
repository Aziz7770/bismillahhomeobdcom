import { afterEach, expect, it, vi } from "vitest";
const sendMetaEvent = vi.hoisted(() => vi.fn().mockResolvedValue(true));
vi.mock("./meta-capi.server", () => ({ sendMetaEvent }));
import { deliverOrder } from "./order-delivery.server";
import { orderSchema } from "./order-schema";
import { resetOrderDedupe } from "./order-idempotency.server";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks(); resetOrderDedupe(); });

const telegramEnv = () => {
  vi.stubEnv("LOVABLE_API_KEY", ""); vi.stubEnv("TELEGRAM_API_KEY", "");
  vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:abc"); vi.stubEnv("TELEGRAM_GROUP_CHAT_ID", "test-chat");
};

it("uses the order ID for Purchase only after Telegram succeeds", async () => {
  vi.stubEnv("LOVABLE_API_KEY", "test-key"); vi.stubEnv("TELEGRAM_API_KEY", "test-key"); vi.stubEnv("TELEGRAM_GROUP_CHAT_ID", "test-chat");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) }));
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "order-12345678", eventId: "different-12345678", sourceUrl: "https://bismillahhomeobd.com/checkout" });
  expect(await deliverOrder(data, {})).toEqual({ ok: true, trackingAccepted: true, orderId: "order-12345678" });
  expect(sendMetaEvent).toHaveBeenCalledWith(expect.objectContaining({ eventName: "Purchase", eventId: "order-12345678" }), {});
});

it("does not report Purchase after a rejected Telegram delivery", async () => {
  vi.stubEnv("LOVABLE_API_KEY", "test-key"); vi.stubEnv("TELEGRAM_API_KEY", "test-key"); vi.stubEnv("TELEGRAM_GROUP_CHAT_ID", "test-chat");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500, text: async () => "boom" }));
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "order-12345678" });
  expect(await deliverOrder(data, {})).toEqual({ ok: false, error: "send_failed" });
  expect(sendMetaEvent).not.toHaveBeenCalled();
});

it("sends straight to Telegram with a self-hosted bot token and no Lovable key", async () => {
  telegramEnv();
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  vi.stubGlobal("fetch", fetchMock);
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "order-12345678" });
  expect((await deliverOrder(data, {})).ok).toBe(true);
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://api.telegram.org/bot123:abc/sendMessage");
});

it("delivers an order ID once even when the browser retries the same payload", async () => {
  telegramEnv();
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  vi.stubGlobal("fetch", fetchMock);
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "dup-12345678" });
  expect(await deliverOrder(data, {})).toEqual({ ok: true, trackingAccepted: true, orderId: "dup-12345678" });
  expect(await deliverOrder(data, {})).toEqual({ ok: true, trackingAccepted: true, orderId: "dup-12345678" });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(sendMetaEvent).toHaveBeenCalledTimes(1);
});

it("shares one delivery between concurrent duplicates of the same order ID", async () => {
  telegramEnv();
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  vi.stubGlobal("fetch", fetchMock);
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "race-12345678" });
  const results = await Promise.all([deliverOrder(data, {}), deliverOrder(data, {})]);
  expect(results.every((r) => r.ok)).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(sendMetaEvent).toHaveBeenCalledTimes(1);
});

it("retries a Telegram request that fails with a transient error", async () => {
  telegramEnv();
  const fetchMock = vi.fn()
    .mockResolvedValueOnce({ ok: false, status: 503, text: async () => "unavailable" })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true }) });
  vi.stubGlobal("fetch", fetchMock);
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "retry-12345678" });
  expect(await deliverOrder(data, {})).toMatchObject({ ok: true, orderId: "retry-12345678" });
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it("does not retry a Telegram request the service rejected", async () => {
  telegramEnv();
  const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 400, text: async () => "bad request" });
  vi.stubGlobal("fetch", fetchMock);
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "reject-12345678" });
  expect(await deliverOrder(data, {})).toEqual({ ok: false, error: "send_failed" });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(sendMetaEvent).not.toHaveBeenCalled();
});

it("lets the customer retry after a failed delivery with the same order ID", async () => {
  telegramEnv();
  const fetchMock = vi.fn()
    .mockResolvedValueOnce({ ok: false, status: 400, text: async () => "bad request" })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true }) });
  vi.stubGlobal("fetch", fetchMock);
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "recover-12345678" });
  expect(await deliverOrder(data, {})).toEqual({ ok: false, error: "send_failed" });
  expect(await deliverOrder(data, {})).toMatchObject({ ok: true, orderId: "recover-12345678" });
});
