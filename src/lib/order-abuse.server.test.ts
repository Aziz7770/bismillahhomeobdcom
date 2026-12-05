import { describe, expect, it } from "vitest";
import { allowOrderAttempt } from "./order-abuse.server";
describe("allowOrderAttempt", () => {
  it("blocks the 6th attempt from one IP within 10 minutes, then allows again", () => {
    const t = 1_000_000;
    for (let i = 0; i < 5; i++) expect(allowOrderAttempt("ip-a", t + i)).toBe(true);
    expect(allowOrderAttempt("ip-a", t + 10)).toBe(false);
    expect(allowOrderAttempt("ip-b", t + 10)).toBe(true);
    expect(allowOrderAttempt("ip-a", t + 10 * 60 * 1000 + 5)).toBe(true);
  });
});
