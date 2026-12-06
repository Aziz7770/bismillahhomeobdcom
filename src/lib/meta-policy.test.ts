import { describe, expect, it } from "vitest";
import { canonicalUrl, isMetaHost, isMetaRegionAllowed, isMetaServerAllowed, isMetaSource, metaClientFromHeaders } from "./meta-policy";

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

  it.each(["BD", "US", "IN", "SG"])("allows ordinary measurement outside consent regions: %s", (country) => {
    expect(isMetaRegionAllowed(country)).toBe(true);
  });

  it.each(["DE", "FR", "GB", "CH", "CA", "XX", "T1", "", undefined])("fails closed for consent or unknown region: %s", (country) => {
    expect(isMetaRegionAllowed(country)).toBe(false);
    expect(isMetaServerAllowed({ country })).toBe(false);
  });

  it("blocks server sending when Global Privacy Control applies", () => {
    expect(isMetaServerAllowed({ country: "US", gpc: true })).toBe(false);
    expect(isMetaServerAllowed({ country: "US", gpc: false })).toBe(true);
  });

  it("uses the same IP, user-agent, country and GPC policy on every server path", () => {
    const headers = new Headers({
      "cf-connecting-ip": "203.0.113.10",
      "user-agent": "customer-browser",
      "cf-ipcountry": "BD",
      "sec-gpc": "1",
    });
    expect(metaClientFromHeaders(headers)).toEqual({ ip: "203.0.113.10", ua: "customer-browser", country: "BD", gpc: true });
  });
});
