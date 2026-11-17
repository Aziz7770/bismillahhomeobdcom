import { describe, expect, it } from "vitest";
import { orderSchema } from "./order-schema";

const input = { name: "Test Customer", phone: "01354452108", district: "ঢাকা", upazila: "সাভার", address: "বাসা" };

describe("order validation", () => {
  it("accepts 11 English digits", () => {
    expect(orderSchema.parse(input).phone).toBe("01354452108");
  });
  it("accepts and normalizes 11 Bengali digits", () => {
    expect(orderSchema.parse({ ...input, phone: "০১৩৫৪৪৫২১০৮" }).phone).toBe("01354452108");
  });
  it("rejects phone numbers not containing 11 digits", () => {
    expect(orderSchema.safeParse({ ...input, phone: "0135445210" }).success).toBe(false);
    expect(orderSchema.safeParse({ ...input, phone: "013544521089" }).success).toBe(false);
  });
  it("accepts short nonempty delivery addresses", () => {
    expect(orderSchema.parse({ ...input, address: " A " }).address).toBe("A");
    expect(orderSchema.safeParse({ ...input, address: "  " }).success).toBe(false);
  });
});