import { z } from "zod";

export const ORDER_VALUE_BDT = 1200;

// Browser-reported events. Purchase is excluded: it is only sent by the server after a delivered order.
export const metaBrowserEventSchema = z.preprocess(
  (input) => {
    if (!input || typeof input !== "object" || Array.isArray(input)) return input;
    const data = input as Record<string, unknown>;
    return { ...data, eventId: data["event_id"] ?? data["eventId"] };
  },
  z.object({
    eventName: z.enum(["PageView", "ViewContent", "InitiateCheckout"]),
    eventId: z.string().trim().min(8).max(64),
    fbp: z.string().trim().max(1000).optional().catch(undefined),
    fbc: z.string().trim().max(1000).optional().catch(undefined),
    externalId: z.string().trim().min(1).max(100).optional().catch(undefined),
    sourceUrl: z.string().trim().max(500).optional().catch(undefined),
    testEventCode: z
      .string()
      .regex(/^TEST\d{1,20}$/)
      .optional(),
  }),
);

export type MetaBrowserEvent = z.infer<typeof metaBrowserEventSchema>;
