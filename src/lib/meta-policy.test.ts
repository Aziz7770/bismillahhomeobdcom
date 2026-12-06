import { describe, expect, it } from "vitest";
import { canonicalUrl, isMetaHost, isMetaServerAllowed, isMetaSource, metaClientFromHeaders } from "./meta-policy";

describe("merchant tracking boundary", () => {
  it("allows the merchant hostname with and without www", () => {
    expect(isMetaHost("bismillahhomeobd.com")).toBe(true);
    expect(isMetaHost("www.bismillahhomeobd.com")).toBe(true);
    for (const host of ["localhost", "bismillahhomeobdcom.lovable.app", "bismillahhomeobd.com.evil.test"]) expect(isMetaHost(host)).toBe(false);
  });

  it("requires a merchant HTTPS source URL for server sending", () => {
    expect(isMetaSource("https://bismillahhomeobd.com/checkout")).toBe(true);
    expect(isMetaSource("https://www.bismillahhomeobd.com/")).toBe(true);
    expect(isMetaSource("https://bismillahhomeobdcom.lovable.app/checkout")).toBe(false);
    expect(isMetaSource(undefined)).toBe(false);
    expect(isMetaSource("http://bismillahhomeobd.com/")).toBe(false);
  });

  it("builds canonicals for the current path on the merchant domain", () => {
    expect(canonicalUrl("/")).toBe("https://bismillahhomeobd.com/");
    expect(canonicalUrl("/checkout")).toBe("https://bismillahhomeobd.com/checkout");
  });

  it("has no region check: only Global Privacy Control blocks server sending", () => {
    expect(isMetaServerAllowed({})).toBe(true);
    expect(isMetaServerAllowed({ gpc: false })).toBe(true);
    expect(isMetaServerAllowed({ gpc: true })).toBe(false);
  });

  it("uses the same IP, user-agent and GPC policy on every server path", () => {
    const headers = new Headers({
      "cf-connecting-ip": "203.0.113.10",
      "user-agent": "customer-browser",
      "cf-ipcountry": "DE",
      "sec-gpc": "1",
    });
    expect(metaClientFromHeaders(headers)).toEqual({ ip: "203.0.113.10", ua: "customer-browser", gpc: true });
  });
});
