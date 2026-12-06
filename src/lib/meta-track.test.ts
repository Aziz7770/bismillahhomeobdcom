import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { buildFbc, firePixel, metaContext, trackMetaEvent } from "./meta-track";

const originalLocation = window.location;
beforeEach(() => { Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobd.com/"), configurable: true }); });

afterEach(() => {
  Object.defineProperty(window, "location", { value: originalLocation, configurable: true });
  vi.unstubAllGlobals();
  document.cookie = "_fbc=; Max-Age=0; Path=/";
  document.cookie = "_fbp=; Max-Age=0; Path=/";
  window.history.replaceState(null, "", "/");
});

it("builds the click ID in Meta's fb.1.<time>.<fbclid> format", () => {
  expect(buildFbc("AbC123", 1700000000000)).toBe("fb.1.1700000000000.AbC123");
});

it("sends the ad click ID even before the pixel has set its cookie", () => {
  Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobd.com/?fbclid=IwAR0xyz"), configurable: true });
  const ctx = metaContext();
  expect(ctx.fbc).toMatch(/^fb\.1\.\d+\.IwAR0xyz$/);
  expect(ctx.fbp).toMatch(/^fb\.1\.\d+\.\d{10}$/);
  expect(ctx.externalId).toBeTruthy();
});

it("keeps the click ID on later pages without fbclid in the address", () => {
  Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobd.com/?fbclid=IwAR0keep"), configurable: true });
  metaContext();
  Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobd.com/checkout"), configurable: true });
  expect(metaContext().fbc).toMatch(/\.IwAR0keep$/);
});

it.each(["ViewContent", "InitiateCheckout"] as const)("shares one UUID between %s Pixel and CAPI", async (eventName) => {
  const fbq = vi.fn(); Object.assign(window, { fbq });
  const fetchMock = vi.fn().mockResolvedValue({ ok: true }); vi.stubGlobal("fetch", fetchMock);
  await trackMetaEvent(eventName);
  const payload = JSON.parse(fetchMock.mock.calls[0]?.[1].body);
  expect(payload.event_id).toMatch(/^[0-9a-f-]{36}$/);
  expect(fbq.mock.calls[0]?.[3]).toEqual({ eventID: payload.event_id });
  expect(fbq.mock.calls[0]?.[2].contents).toEqual([{ id: "combo-pack", quantity: 1, item_price: 1450 }]);
});

it("does not capture identifiers or send events from preview", async () => {
  Object.defineProperty(window, "location", { value: new URL("https://bismillahhomeobdcom.lovable.app/"), configurable: true });
  const fbq = vi.fn(); Object.assign(window, { fbq });
  const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
  expect(metaContext()).toEqual({});
  await trackMetaEvent("ViewContent");
  expect(fbq).not.toHaveBeenCalled(); expect(fetchMock).not.toHaveBeenCalled();
});

it("reports Purchase only once for the same confirmed order ID", () => {
  const fbq = vi.fn(); Object.assign(window, { fbq });
  firePixel("Purchase", "confirmed-order-repeat-1234");
  firePixel("Purchase", "confirmed-order-repeat-1234");
  expect(fbq).toHaveBeenCalledOnce();
  expect(fbq.mock.calls[0]?.[3]).toEqual({ eventID: "confirmed-order-repeat-1234" });
});

it("does not collapse different events or orders into one event", () => {
  const fbq = vi.fn(); Object.assign(window, { fbq });
  firePixel("Purchase", "confirmed-order-distinct-1234");
  firePixel("Purchase", "confirmed-order-distinct-5678");
  firePixel("InitiateCheckout", "confirmed-order-distinct-1234");
  expect(fbq).toHaveBeenCalledTimes(3);
});

it("does not initialize identifiers or send paired events on www", async () => {
  Object.defineProperty(window, "location", { value: new URL("https://www.bismillahhomeobd.com/"), configurable: true });
  const fbq = vi.fn(); Object.assign(window, { fbq });
  const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
  expect(metaContext()).toEqual({});
  await trackMetaEvent("ViewContent");
  expect(fbq).not.toHaveBeenCalled(); expect(fetchMock).not.toHaveBeenCalled();
});
