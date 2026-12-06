import { afterEach, expect, it, vi } from "vitest";
import { sendMetaEvent } from "./meta-capi.server";

const allowedClient = { country: "US", ip: "203.0.113.10", ua: "customer-browser" };

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

async function hash(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function mockMetaSuccess() {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ events_received: 1 }) });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

it("forwards the same event ID to the configured dataset and current Graph API", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = mockMetaSuccess();
  expect(await sendMetaEvent({ eventName: "Purchase", eventId: "order-12345678", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, allowedClient)).toBe(true);
  const body = JSON.parse(fetchMock.mock.calls[0]?.[1].body);
  expect(body.data[0].event_id).toBe("order-12345678");
  expect(body.data[0].event_name).toBe("Purchase");
  expect(fetchMock.mock.calls[0]?.[0]).toContain("/v27.0/2295398234343731/events");
});

it("omits customer matching when no explicit advertising acceptance exists", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = mockMetaSuccess();
  await sendMetaEvent({ eventName: "Purchase", eventId: "order-customer-1234", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, allowedClient);
  const event = JSON.parse(fetchMock.mock.calls[0]?.[1].body).data[0];
  expect(event.user_data.country).toEqual([await hash("bd")]);
  expect(event.user_data.client_ip_address).toBe("203.0.113.10");
  expect(event.user_data.client_user_agent).toBe("customer-browser");
  for (const field of ["ph", "external_id", "fn", "ln", "ct", "st", "em", "zp", "address"]) expect(event.user_data).not.toHaveProperty(field);
});

it("sends complete product contents with every permitted server event", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = mockMetaSuccess();
  await sendMetaEvent({ eventName: "InitiateCheckout", eventId: "checkout-contents-1234", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, allowedClient);
  const event = JSON.parse(fetchMock.mock.calls[0]?.[1].body).data[0];
  expect(event.custom_data).toEqual({
    currency: "BDT",
    value: 1450,
    content_type: "product",
    content_ids: ["combo-pack"],
    contents: [{ id: "combo-pack", quantity: 1, item_price: 1450 }],
    num_items: 1,
  });
});

it("uses the optional server test-event code only when explicitly configured", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  vi.stubEnv("META_TEST_EVENT_CODE", "TEST67012");
  const fetchMock = mockMetaSuccess();
  await sendMetaEvent({ eventName: "Purchase", eventId: "order-test-code-1234", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, allowedClient);
  const body = JSON.parse(fetchMock.mock.calls[0]?.[1].body);
  expect(body.test_event_code).toBe("TEST67012");
});

it("never calls Meta for preview traffic even when a token exists", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
  expect(await sendMetaEvent({ eventName: "ViewContent", eventId: "preview-1234", sourceUrl: "https://bismillahhomeobdcom.lovable.app/", value: 1450 }, allowedClient)).toBe(false);
  expect(fetchMock).not.toHaveBeenCalled();
});

it.each(["DE", "GB", "CH", "CA", "XX", "T1", undefined])("blocks server sending for consent or unknown region %s", async (country) => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = mockMetaSuccess();
  expect(await sendMetaEvent({ eventName: "ViewContent", eventId: "region-block-1234", sourceUrl: "https://bismillahhomeobd.com/", value: 1450 }, { country })).toBe(false);
  expect(fetchMock).not.toHaveBeenCalled();
});

it("blocks server sending under Global Privacy Control even outside consent regions", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = mockMetaSuccess();
  expect(await sendMetaEvent({ eventName: "Purchase", eventId: "gpc-block-1234", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, { country: "US", gpc: true })).toBe(false);
  expect(fetchMock).not.toHaveBeenCalled();
});

it("retries a permitted Meta request that fails with a transient error", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = vi.fn()
    .mockResolvedValueOnce({ ok: false, status: 503, text: async () => "unavailable" })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ events_received: 1 }) });
  vi.stubGlobal("fetch", fetchMock);
  expect(await sendMetaEvent({ eventName: "Purchase", eventId: "capi-retry-1234", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, allowedClient)).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it("does not retry a Meta request the service rejected", async () => {
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "test-token");
  const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 400, text: async () => "invalid parameter" });
  vi.stubGlobal("fetch", fetchMock);
  expect(await sendMetaEvent({ eventName: "Purchase", eventId: "capi-reject-1234", sourceUrl: "https://bismillahhomeobd.com/checkout", value: 1450 }, allowedClient)).toBe(false);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
