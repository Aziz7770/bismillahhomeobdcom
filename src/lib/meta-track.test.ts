import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { resetMetaPermissionForTests, resolveMetaPermission } from "./meta-permission";
import { buildFbc, buildFbp, firePixel, initializeMeta, metaContext, resetMetaTrackingForTests, trackMetaEvent } from "./meta-track";

const originalLocation = window.location;

type EventPayload = { event_id?: string; eventName?: string; fbp?: string; fbc?: string };

function mockMetaNetwork(region = "US") {
  const eventPayloads: EventPayload[] = [];
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    if (input === "/cdn-cgi/trace") {
      return { ok: true, text: async () => `h=${window.location.hostname}\nloc=${region}\n` };
    }
    if (init?.body) eventPayloads.push(JSON.parse(String(init.body)) as EventPayload);
    return { ok: true, json: async () => ({ ok: true }) };
  });
  vi.stubGlobal("fetch", fetchMock);
  return { fetchMock, eventPayloads };
}

beforeEach(() => {
  Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobd.com/"), configurable: true });
  Object.defineProperty(navigator, "globalPrivacyControl", { value: undefined, configurable: true });
  resetMetaPermissionForTests();
  resetMetaTrackingForTests();
  const win = window as unknown as { fbq?: unknown; _fbq?: unknown };
  delete win.fbq;
  delete win._fbq;
  document.querySelectorAll('script[src*="fbevents.js"]').forEach((script) => script.remove());
  window.localStorage.clear();
});

afterEach(() => {
  Object.defineProperty(window, "location", { value: originalLocation, configurable: true });
  Object.defineProperty(navigator, "globalPrivacyControl", { value: undefined, configurable: true });
  resetMetaPermissionForTests();
  resetMetaTrackingForTests();
  vi.unstubAllGlobals();
  document.cookie = "_fbc=; Max-Age=0; Path=/";
  document.cookie = "_fbp=; Max-Age=0; Path=/";
  window.history.replaceState(null, "", "/");
});

it("builds Meta click and browser IDs in the documented format", () => {
  expect(buildFbc("AbC123", 1700000000000)).toBe("fb.1.1700000000000.AbC123");
  expect(buildFbp(1700000000000, "1234567890")).toBe("fb.1.1700000000000.1234567890");
});

it("sends the ad click ID after permission even before the pixel sets its cookie", async () => {
  Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobd.com/?fbclid=IwAR0xyz"), configurable: true });
  mockMetaNetwork();
  await resolveMetaPermission();
  const ctx = metaContext();
  expect(ctx.fbc).toMatch(/^fb\.1\.\d+\.IwAR0xyz$/);
  expect(ctx.fbp).toMatch(/^fb\.1\.\d+\.\d{10}$/);
  expect(ctx).not.toHaveProperty("externalId");
});

it("keeps the click ID on later pages without fbclid in the address", async () => {
  Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobd.com/?fbclid=IwAR0keep"), configurable: true });
  mockMetaNetwork();
  await resolveMetaPermission();
  metaContext();
  Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobd.com/checkout"), configurable: true });
  expect(metaContext().fbc).toMatch(/\.IwAR0keep$/);
});

it.each(["ViewContent", "InitiateCheckout"] as const)("shares one UUID between %s Pixel and CAPI", async (eventName) => {
  const fbq = vi.fn(); Object.assign(window, { fbq });
  const { eventPayloads } = mockMetaNetwork();
  await trackMetaEvent(eventName);
  expect(eventPayloads[0]?.event_id).toMatch(/^[0-9a-f-]{36}$/);
  expect(fbq.mock.calls[0]?.[3]).toEqual({ eventID: eventPayloads[0]?.event_id });
  expect(fbq.mock.calls[0]?.[2].contents).toEqual([{ id: "combo-pack", quantity: 1, item_price: 1450 }]);
});

it("does not capture identifiers or send events from preview", async () => {
  Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobdcom.lovable.app/"), configurable: true });
  const fbq = vi.fn(); Object.assign(window, { fbq });
  const { fetchMock } = mockMetaNetwork();
  expect(metaContext()).toEqual({});
  await trackMetaEvent("ViewContent");
  expect(fbq).not.toHaveBeenCalled();
  expect(fetchMock).not.toHaveBeenCalled();
});

it("captures no identifiers before the region lookup permits measurement", () => {
  const { fetchMock } = mockMetaNetwork();
  expect(metaContext()).toEqual({});
  expect(fetchMock).not.toHaveBeenCalled();
});

it("reports Purchase only once for the same confirmed order ID", async () => {
  const fbq = vi.fn(); Object.assign(window, { fbq });
  mockMetaNetwork();
  await resolveMetaPermission();
  firePixel("Purchase", "confirmed-order-repeat-1234");
  firePixel("Purchase", "confirmed-order-repeat-1234");
  expect(fbq).toHaveBeenCalledOnce();
  expect(fbq.mock.calls[0]?.[3]).toEqual({ eventID: "confirmed-order-repeat-1234" });
});

it("does not collapse different events or orders into one event", async () => {
  const fbq = vi.fn(); Object.assign(window, { fbq });
  mockMetaNetwork();
  await resolveMetaPermission();
  firePixel("Purchase", "confirmed-order-distinct-1234");
  firePixel("Purchase", "confirmed-order-distinct-5678");
  firePixel("InitiateCheckout", "confirmed-order-distinct-1234");
  expect(fbq).toHaveBeenCalledTimes(3);
});

it("does not initialize identifiers or send paired events on www", async () => {
  Object.defineProperty(window, "location", { value: new URL("https://www.bismillahhomeobd.com/"), configurable: true });
  const fbq = vi.fn(); Object.assign(window, { fbq });
  const { fetchMock } = mockMetaNetwork();
  expect(metaContext()).toEqual({});
  await trackMetaEvent("ViewContent");
  expect(fbq).not.toHaveBeenCalled();
  expect(fetchMock).not.toHaveBeenCalled();
});

it.each(["DE", "GB", "CH", "CA", "XX", "T1"])("blocks Pixel, identifiers and CAPI in consent/unknown region %s", async (region) => {
  const fbq = vi.fn(); Object.assign(window, { fbq });
  const { eventPayloads } = mockMetaNetwork(region);
  await trackMetaEvent("ViewContent");
  expect(fbq).not.toHaveBeenCalled();
  expect(eventPayloads).toHaveLength(0);
  expect(metaContext()).toEqual({});
});

it("fails closed when the region lookup fails", async () => {
  const fbq = vi.fn(); Object.assign(window, { fbq });
  const fetchMock = vi.fn().mockResolvedValue({ ok: false });
  vi.stubGlobal("fetch", fetchMock);
  await trackMetaEvent("ViewContent");
  expect(fbq).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledOnce();
  expect(fetchMock.mock.calls[0]?.[0]).toBe("/cdn-cgi/trace");
});

it("Global Privacy Control blocks measurement everywhere without a region request", async () => {
  Object.defineProperty(navigator, "globalPrivacyControl", { value: true, configurable: true });
  const fbq = vi.fn(); Object.assign(window, { fbq });
  const { fetchMock, eventPayloads } = mockMetaNetwork();
  await trackMetaEvent("ViewContent");
  expect(fetchMock).not.toHaveBeenCalled();
  expect(fbq).not.toHaveBeenCalled();
  expect(eventPayloads).toHaveLength(0);
});

it("loads one Pixel and gives the initial PageView one UUID after permission", async () => {
  mockMetaNetwork();
  await initializeMeta();
  await initializeMeta();
  const fbq = (window as unknown as { fbq: { queue: unknown[][] } }).fbq;
  expect(fbq.queue).toHaveLength(2);
  expect(fbq.queue[0]?.slice(0, 2)).toEqual(["init", "2295398234343731"]);
  expect(fbq.queue[1]?.[0]).toBe("track");
  expect(fbq.queue[1]?.[1]).toBe("PageView");
  expect(fbq.queue[1]?.[3]).toEqual({ eventID: expect.stringMatching(/^[0-9a-f-]{36}$/) });
  expect(document.querySelectorAll('script[src*="fbevents.js"]')).toHaveLength(1);
});

it("does not load the Pixel when regional permission is denied", async () => {
  mockMetaNetwork("DE");
  await initializeMeta();
  expect(window).not.toHaveProperty("fbq");
  expect(document.querySelectorAll('script[src*="fbevents.js"]')).toHaveLength(0);
});
