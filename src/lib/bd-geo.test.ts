import { describe, expect, it } from "vitest";
import { districts } from "./bd-locations";
import { metaGeo } from "./bd-geo";

describe("metaGeo", () => {
  it("maps every listed district to a lowercase English city and division", () => {
    for (const d of districts) {
      const g = metaGeo(d);
      expect(g.ct, d).toMatch(/^[a-z]+$/);
      expect(g.st, d).toMatch(/^[a-z]+$/);
    }
  });
  it("maps known districts", () => {
    expect(metaGeo("ঢাকা")).toEqual({ ct: "dhaka", st: "dhaka" });
    expect(metaGeo("কক্সবাজার")).toEqual({ ct: "coxsbazar", st: "chittagong" });
  });
  it("returns nothing for unknown or empty input", () => {
    expect(metaGeo("অজানা")).toEqual({});
    expect(metaGeo(undefined)).toEqual({});
  });
});
