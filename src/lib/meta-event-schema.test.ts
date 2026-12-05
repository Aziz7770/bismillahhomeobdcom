import { expect, it } from "vitest";
import { metaBrowserEventSchema } from "./meta-event-schema";

const base = { eventId: "abcdef12-3456", sourceUrl: "https://bismillahhomeobd.com/" };
it("accepts ViewContent and InitiateCheckout from the browser", () => {
  expect(metaBrowserEventSchema.safeParse({ ...base, eventName: "ViewContent" }).success).toBe(true);
  expect(metaBrowserEventSchema.safeParse({ ...base, eventName: "InitiateCheckout" }).success).toBe(true);
});
it("rejects Purchase from the browser endpoint so a purchase is only sent after a delivered order", () => {
  expect(metaBrowserEventSchema.safeParse({ ...base, eventName: "Purchase" }).success).toBe(false);
});
it("preserves the browser's event_id when parsing the hosted request", () => {
  expect(metaBrowserEventSchema.parse({ eventName: "ViewContent", event_id: "uuid-12345678", sourceUrl: base.sourceUrl }).eventId).toBe("uuid-12345678");
});
