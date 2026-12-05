import { describe, expect, it, vi } from "vitest";
import { canonicalUrl, isMetaHost, isMetaSource, META_BOOTSTRAP } from "./meta-policy";

describe("merchant tracking boundary", () => {
  it("allows only the exact requested merchant hostname", () => {
    expect(isMetaHost("bismillahhomeobd.com")).toBe(true);
    expect(isMetaHost("www.bismillahhomeobd.com")).toBe(false);
    for (const host of ["localhost", "bismillahhomeobdcom.lovable.app", "bismillahhomeobd.com.evil.test"]) expect(isMetaHost(host)).toBe(false);
  });
  it("requires a merchant HTTPS source URL for server sending", () => {
    expect(isMetaSource("https://bismillahhomeobd.com/checkout")).toBe(true);
    expect(isMetaSource("https://www.bismillahhomeobd.com/")).toBe(false);
    expect(isMetaSource("https://bismillahhomeobdcom.lovable.app/checkout")).toBe(false);
    expect(isMetaSource(undefined)).toBe(false);
    expect(isMetaSource("http://bismillahhomeobd.com/")).toBe(false);
  });
  it("builds canonicals for the current path on the merchant domain", () => {
    expect(canonicalUrl("/")).toBe("https://bismillahhomeobd.com/");
    expect(canonicalUrl("/checkout")).toBe("https://bismillahhomeobd.com/checkout");
  });
  it("initializes once and gives the initial browser PageView one UUID", () => {
    const uuid = vi.fn(() => "00000000-0000-4000-8000-000000000001");
    const win: Record<string, unknown> = { location: { hostname: "bismillahhomeobd.com" } };
    const doc = { createElement: () => ({}), getElementsByTagName: () => [{ parentNode: { insertBefore: vi.fn() } }] };
    const run = new Function("window", "document", "crypto", `${META_BOOTSTRAP.replaceAll("fbq(", "window.fbq(")}`);
    run(win, doc, { randomUUID: uuid });
    run(win, doc, { randomUUID: uuid });
    const queue = (win["fbq"] as { queue: unknown[][] }).queue;
    expect(uuid).toHaveBeenCalledOnce();
    expect(Array.from(queue[1] ?? [])).toEqual(["track", "PageView", {}, { eventID: "00000000-0000-4000-8000-000000000001" }]);
    const preview = { location: { hostname: "bismillahhomeobdcom.lovable.app" } };
    run(preview, doc, { randomUUID: uuid });
    expect(preview).not.toHaveProperty("fbq");
  });
});