import { afterEach, expect, it, vi } from "vitest";
import { sendMetaEvent } from "./meta-capi.server";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

it("forwards the same event ID to the configured dataset", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ events_received: 1 }) });
  vi.stubGlobal("fetch", fetchMock);
  expect(await sendMetaEvent({ eventName: "Purchase", eventId: "order-12345678", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, {})).toBe(true);
  const body = JSON.parse(fetchMock.mock.calls[0]?.[1].body);
  expect(body.data[0].event_id).toBe("order-12345678");
  expect(body.data[0].event_name).toBe("Purchase");
});

it("never calls Meta for preview traffic even when a token exists", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
  expect(await sendMetaEvent({ eventName: "ViewContent", eventId: "preview-1234", sourceUrl: "https://bismillahhomeobdcom.lovable.app/", value: 1450 }, {})).toBe(false);
  expect(fetchMock).not.toHaveBeenCalled();
});

it("retries a Meta request that fails with a transient error", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = vi.fn()
    .mockResolvedValueOnce({ ok: false, status: 503, text: async () => "unavailable" })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ events_received: 1 }) });
  vi.stubGlobal("fetch", fetchMock);
  expect(await sendMetaEvent({ eventName: "Purchase", eventId: "capi-retry-1234", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, {})).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it("does not retry a Meta request the service rejected", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 400, text: async () => "invalid parameter" });
  vi.stubGlobal("fetch", fetchMock);
  expect(await sendMetaEvent({ eventName: "Purchase", eventId: "capi-reject-1234", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, {})).toBe(false);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
