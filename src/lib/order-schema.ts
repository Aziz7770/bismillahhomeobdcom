import { z } from "zod";

export const normalizePhone = (value: string) => value.trim().replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit))).replace(/[\s()\-]/g, "");

export const orderSchema = z.object({
  name: z.string().trim().min(1, "নাম পূরণ করা হয়নি।").max(80),
  phone: z.string().max(40).transform(normalizePhone).pipe(z.string().regex(/^\d{11}$/, "বাংলা বা ইংরেজিতে ১১ সংখ্যার নম্বর দিন।")),
  district: z.string().trim().min(1, "জেলা পূরণ করা হয়নি।").max(40),
  upazila: z.string().trim().min(1, "থানা / উপজেলা পূরণ করা হয়নি।").max(60),
  address: z.string().trim().max(300).optional().default(""),
  note: z.string().trim().max(300).optional().default(""),
  // Tracking fields are optional extras: an odd or overlong value (e.g. a long Facebook click ID) is dropped, never blocks the order.
  eventId: z.string().trim().min(1).max(64).optional().catch(undefined),
  orderId: z.string().trim().regex(/^[a-zA-Z0-9-]{8,64}$/).optional().catch(undefined),
  fbp: z.string().trim().max(1000).optional().catch(undefined),
  fbc: z.string().trim().max(1000).optional().catch(undefined),
  externalId: z.string().trim().min(1).max(100).optional().catch(undefined),
  sourceUrl: z.string().trim().max(500).optional().catch(undefined),
  testEventCode: z.string().regex(/^TEST\d{1,20}$/).optional().catch(undefined),
});

export type OrderInput = z.infer<typeof orderSchema>;