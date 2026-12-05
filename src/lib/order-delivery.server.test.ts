import { afterEach, expect, it, vi } from "vitest";
const sendMetaEvent = vi.hoisted(() => vi.fn().mockResolvedValue(true));
vi.mock("./meta-capi.server", () => ({ sendMetaEvent }));
import { deliverOrder } from "./order-delivery.server";
import { orderSchema } from "./order-schema";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks(); });
it("uses the order ID for Purchase only after Telegram succeeds", async () => {
  vi.stubEnv("LOVABLE_API_KEY", "test-key"); vi.stubEnv("TELEGRAM_API_KEY", "test-key"); vi.stubEnv("TELEGRAM_GROUP_CHAT_ID", "test-chat");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) }));
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "order-12345678", eventId: "different-12345678", sourceUrl: "https://bismillahhomeobd.com/checkout" });
  expect(await deliverOrder(data, {})).toEqual({ ok: true, trackingAccepted: true, orderId: "order-12345678" });
  expect(sendMetaEvent).toHaveBeenCalledWith(expect.objectContaining({ eventName: "Purchase", eventId: "order-12345678" }), {});
});
it("does not report Purchase after a rejected Telegram delivery", async () => {
  vi.stubEnv("LOVABLE_API_KEY", "test-key"); vi.stubEnv("TELEGRAM_API_KEY", "test-key"); vi.stubEnv("TELEGRAM_GROUP_CHAT_ID", "test-chat");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "order-12345678" });
  expect(await deliverOrder(data, {})).toEqual({ ok: false, error: "send_failed" });
  expect(sendMetaEvent).not.toHaveBeenCalled();
});it("sends straight to Telegram with a self-hosted bot token and no Lovable key", async () => {
  vi.stubEnv("LOVABLE_API_KEY", ""); vi.stubEnv("TELEGRAM_API_KEY", ""); vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:abc"); vi.stubEnv("TELEGRAM_GROUP_CHAT_ID", "test-chat");
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  vi.stubGlobal("fetch", fetchMock);
  const data = orderSchema.parse({ name: "Test", phone: "12345678901", district: "ঢাকা", upazila: "সাভার", orderId: "order-12345678" });
  expect((await deliverOrder(data, {})).ok).toBe(true);
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://api.telegram.org/bot123:abc/sendMessage");
});
