import { afterEach, expect, it } from "vitest";
import { buildFbc, metaContext } from "./meta-track";

afterEach(() => {
  document.cookie = "_fbc=; Max-Age=0; Path=/";
  document.cookie = "_fbp=; Max-Age=0; Path=/";
  window.history.replaceState(null, "", "/");
});

it("builds the click ID in Meta's fb.1.<time>.<fbclid> format", () => {
  expect(buildFbc("AbC123", 1700000000000)).toBe("fb.1.1700000000000.AbC123");
});

it("sends the ad click ID even before the pixel has set its cookie", () => {
  window.history.replaceState(null, "", "/?fbclid=IwAR0xyz");
  const ctx = metaContext();
  expect(ctx.fbc).toMatch(/^fb\.1\.\d+\.IwAR0xyz$/);
  expect(ctx.fbp).toMatch(/^fb\.1\.\d+\.\d{10}$/);
  expect(ctx.externalId).toBeTruthy();
});

it("keeps the click ID on later pages without fbclid in the address", () => {
  window.history.replaceState(null, "", "/?fbclid=IwAR0keep");
  metaContext();
  window.history.replaceState(null, "", "/checkout");
  expect(metaContext().fbc).toMatch(/\.IwAR0keep$/);
});
