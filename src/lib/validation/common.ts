import { z } from "zod";

export const uuidSchema = z.string().uuid();

export const moneySchema = z
  .union([z.number(), z.string()])
  .transform((v) => (typeof v === "string" ? Number(v) : v))
  .refine((v) => Number.isFinite(v), "Invalid amount");

export const qtySchema = z
  .union([z.number(), z.string()])
  .transform((v) => (typeof v === "string" ? Number(v) : v))
  .refine((v) => Number.isFinite(v) && v >= 0, "Invalid quantity");

export const companyOnboardingSchema = z.object({
  legalName: z.string().min(2, "Legal name is required"),
  displayName: z.string().optional(),
  currencyCode: z.string().default("PKR"),
  timezone: z.string().default("Asia/Karachi"),
  fiscalYearStartMonth: z.coerce.number().int().min(1).max(12).default(7),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const signUpSchema = signInSchema.extend({
  fullName: z.string().min(2),
});

export const journalLineSchema = z.object({
  accountId: z.string().uuid(),
  description: z.string().optional(),
  debit: moneySchema.default(0),
  credit: moneySchema.default(0),
});

export const journalEntrySchema = z.object({
  entryDate: z.string().min(1),
  memo: z.string().optional(),
  lines: z.array(journalLineSchema).min(2),
});

export type CompanyOnboardingInput = z.infer<typeof companyOnboardingSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
