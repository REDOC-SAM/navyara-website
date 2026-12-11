import { z } from "zod";

/**
 * Environment variables, validated once at server start (see src/instrumentation.ts).
 *
 * Public (NEXT_PUBLIC_*) values are bundled into browser code, so they must never
 * hold secrets. The Supabase anon key is designed to be public: Row Level Security
 * in supabase/schema.sql decides what it can do.
 */

const digits = z
  .string()
  .transform((s) => s.replace(/\D/g, ""))
  .pipe(z.string().regex(/^\d{10,15}$/, "must be a phone number with country code, e.g. 919876543210"));

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    /** Set by Vercel: "production", "preview" or "development". */
    VERCEL_ENV: z.enum(["production", "preview", "development"]).optional(),

    NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
    NEXT_PUBLIC_WHATSAPP_NUMBER: digits.optional(),
    NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(20).optional(),
  })
  .superRefine((env, ctx) => {
    const hasUrl = Boolean(env.NEXT_PUBLIC_SUPABASE_URL);
    const hasKey = Boolean(env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    if (hasUrl !== hasKey) {
      ctx.addIssue({
        code: "custom",
        message: "Set both NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, or neither",
      });
    }
    if (env.VERCEL_ENV === "production") {
      if (!hasUrl) ctx.addIssue({ code: "custom", message: "Supabase is required in production" });
      if (!env.NEXT_PUBLIC_WHATSAPP_NUMBER) {
        ctx.addIssue({ code: "custom", message: "NEXT_PUBLIC_WHATSAPP_NUMBER is required in production" });
      }
    }
  });

/** Names that look secret must never be exposed to the browser. */
const SECRET_LOOKING = /SECRET|SERVICE_ROLE|PASSWORD|PRIVATE|TOKEN/i;

export function findExposedSecrets(vars: Record<string, string | undefined>) {
  return Object.keys(vars).filter((k) => k.startsWith("NEXT_PUBLIC_") && SECRET_LOOKING.test(k));
}

export type Env = z.infer<typeof schema>;

export function parseEnv(vars: Record<string, string | undefined>): Env {
  const exposed = findExposedSecrets(vars);
  if (exposed.length) {
    throw new Error(`Secret-looking variables must not use NEXT_PUBLIC_: ${exposed.join(", ")}`);
  }
  // Treat empty strings as unset, which is how .env files usually leave them.
  const cleaned = Object.fromEntries(Object.entries(vars).filter(([, v]) => v !== ""));
  const result = schema.safeParse(cleaned);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  - ${i.path.join(".") || "env"}: ${i.message}`);
    throw new Error(`Invalid environment variables:\n${lines.join("\n")}`);
  }
  return result.data;
}

let cached: Env | undefined;
export function env(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}

/** True when Supabase is configured. Without it the shop runs in read-only demo mode. */
export function hasSupabase() {
  const e = env();
  return Boolean(e.NEXT_PUBLIC_SUPABASE_URL && e.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
