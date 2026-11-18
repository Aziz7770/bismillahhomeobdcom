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
  it("accepts optional addresses", () => {
    expect(orderSchema.parse({ ...input, address: " A " }).address).toBe("A");
    expect(orderSchema.parse({ ...input, address: "  " }).address).toBe("");
    expect(orderSchema.parse({ ...input, address: undefined }).address).toBe("");
  });
  it("accepts any 11 digits without restricting the prefix", () => {
    expect(orderSchema.parse({ ...input, phone: "12345678901" }).phone).toBe("12345678901");
    expect(orderSchema.parse({ ...input, phone: "১২৩৪৫৬৭৮৯০১" }).phone).toBe("12345678901");
  });
  it("accepts formatted and mixed-script 11 digit numbers", () => {
    expect(orderSchema.parse({ ...input, phone: "(১২৩৪৫) 678-৯০১" }).phone).toBe("12345678901");
    expect(orderSchema.safeParse({ ...input, phone: "1234567890a" }).success).toBe(false);
  });
  it("accepts Bengali and English address text", () => {
    expect(orderSchema.parse({ ...input, address: "গ্রাম" }).address).toBe("গ্রাম");
    expect(orderSchema.parse({ ...input, address: "Village" }).address).toBe("Village");
  });
  it("requires district", () => {
    expect(orderSchema.safeParse({ ...input, district: "" }).success).toBe(false);
  });
  it("requires thana or upazila", () => {
    expect(orderSchema.safeParse({ ...input, upazila: "" }).success).toBe(false);
  });
  it("requires a name", () => {
    expect(orderSchema.safeParse({ ...input, name: "" }).success).toBe(false);
    expect(orderSchema.safeParse({ ...input, name: "   " }).success).toBe(false);
  });
});
describe("tracking data never blocks an order", () => {
  it("accepts a long Facebook click ID", () => {
    const fbc = `fb.1.1700000000000.${"x".repeat(400)}`;
    expect(orderSchema.parse({ ...input, fbc }).fbc).toBe(fbc);
  });
  it("drops invalid tracking values instead of rejecting the order", () => {
    const r = orderSchema.safeParse({ ...input, fbc: "x".repeat(5000), eventId: "y".repeat(200), testEventCode: "bad", sourceUrl: "z".repeat(900) });
    expect(r.success).toBe(true);
    expect(r.success && [r.data.fbc, r.data.eventId, r.data.testEventCode, r.data.sourceUrl]).toEqual([undefined, undefined, undefined, undefined]);
  });
});
