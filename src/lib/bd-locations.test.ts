import { describe, expect, it } from "vitest";
import { districts, upazilasByDistrict } from "./bd-locations";

describe("order form locations", () => {
  it("lists all 64 districts, each with thanas/upazilas", () => {
    expect(districts).toHaveLength(64);
    for (const d of districts) expect(upazilasByDistrict[d]!.length).toBeGreaterThan(0);
  });
  it("shows Gopalganj's upazilas including Kashiani", () => {
    expect(upazilasByDistrict["গোপালগঞ্জ"]).toContain("কাশিয়ানী");
  });
});
