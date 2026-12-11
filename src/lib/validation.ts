import { z } from "zod";

/**
 * Every form and server action input is parsed here, so the rules live in one
 * place and are covered by tests (validation.test.ts).
 */

/** Trims and strips control characters other than newline and tab. */
const cleanText = (label: string, max: number) =>
  z
    .string()
    .transform((s) => s.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim())
    .pipe(z.string().max(max, `${label} must be ${max} characters or fewer`));

const requiredText = (label: string, max: number) =>
  cleanText(label, max).pipe(z.string().min(1, `${label} is required`));

const rupees = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .transform(Number)
    .pipe(
      z
        .number({ error: `${label} must be a number` })
        .int(`${label} must be a whole number of rupees`)
        .min(0, `${label} can't be negative`)
        .max(10_000_000, `${label} is too large`),
    );

const optionalRupees = (label: string) =>
  z
    .string()
    .trim()
    .transform((s) => (s === "" ? undefined : s))
    .pipe(rupees(label).optional())
    .transform((n) => n ?? null);

export const productStatus = z.enum(["available", "sold_out", "hidden"], {
  error: "Pick an availability",
});

export const MAX_IMAGES = 8;

export const productSchema = z
  .object({
    id: z.uuid().optional(),
    name: requiredText("Name", 120),
    category: requiredText("Category", 60),
    price: rupees("Price"),
    compare_at_price: optionalRupees("Original price"),
    description: cleanText("Description", 2000),
    status: productStatus,
    featured: z.literal("on").optional().transform(Boolean),
    // https only: a plain URL check would also allow javascript: and data: links.
    existingImages: z.array(z.url({ protocol: /^https$/ })).default([]),
    newImageCount: z.number().int().min(0),
  })
  .refine((p) => p.existingImages.length + p.newImageCount <= MAX_IMAGES, {
    message: `Up to ${MAX_IMAGES} photos per product`,
  });

export const quickUpdateSchema = z.object({
  id: z.uuid(),
  price: rupees("Price"),
  status: productStatus,
});

export const idSchema = z.object({ id: z.uuid() });

export const loginSchema = z.object({
  email: z.email("Enter a valid email").max(254),
  password: z.string().min(1, "Enter your password").max(256),
});

export const mfaCodeSchema = z.object({
  factorId: z.uuid(),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app"),
});

export const newPasswordSchema = z
  .object({
    password: z
      .string()
      .min(12, "Use at least 12 characters")
      .max(128, "Use 128 characters or fewer"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords don't match", path: ["confirm"] });

/* ---------- Helpers ---------- */

export type Parsed<T> = { ok: true; data: T } | { ok: false; error: string };

/** Reads a FormData into a plain object; keys listed in arrayKeys keep every value. */
export function formToObject(form: FormData, arrayKeys: string[] = []) {
  const out: Record<string, unknown> = {};
  for (const key of new Set(form.keys())) {
    if (key.startsWith("$ACTION")) continue; // Next.js internals
    const values = form.getAll(key).filter((v): v is string => typeof v === "string");
    out[key] = arrayKeys.includes(key) ? values : values[0];
  }
  return out;
}

/** Validates input and returns the first problem as a sentence for the user. */
export function parse<S extends z.ZodType>(schema: S, input: unknown): Parsed<z.output<S>> {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  return { ok: false, error: result.error.issues[0]?.message ?? "Invalid input" };
}
