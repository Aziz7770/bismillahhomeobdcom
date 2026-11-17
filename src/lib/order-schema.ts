import { z } from "zod";

export const normalizePhone = (value: string) => value.trim().replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));

export const orderSchema = z.object({
  name: z.string().trim().min(2, "আপনার নাম লিখুন।").max(80),
  phone: z.string().transform(normalizePhone).pipe(z.string().regex(/^01[3-9]\d{8}$/, "বাংলা বা ইংরেজিতে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।")),
  district: z.string().trim().min(2, "জেলা নির্বাচন করুন।").max(40),
  upazila: z.string().trim().min(2, "থানা / উপজেলা নির্বাচন করুন।").max(60),
  address: z.string().trim().min(1, "ডেলিভারির ঠিকানা লিখুন।").max(300),
  note: z.string().trim().max(300).optional().default(""),
  eventId: z.string().trim().max(64).optional(),
  fbp: z.string().trim().max(200).optional(),
  fbc: z.string().trim().max(200).optional(),
  sourceUrl: z.string().trim().max(500).optional(),
});

export type OrderInput = z.infer<typeof orderSchema>;