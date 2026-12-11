import { describe, expect, it } from "vitest";
import { findExposedSecrets, parseEnv } from "./env";

describe("parseEnv", () => {
  it("runs in demo mode with no Supabase keys", () => {
    const env = parseEnv({ NODE_ENV: "development" });
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBeUndefined();
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
  });

  it("treats empty values as unset", () => {
    expect(() => parseEnv({ NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "" })).not.toThrow();
  });

  it("normalises the WhatsApp number", () => {
    expect(parseEnv({ NEXT_PUBLIC_WHATSAPP_NUMBER: "+91 98765 43210" }).NEXT_PUBLIC_WHATSAPP_NUMBER).toBe(
      "919876543210",
    );
  });

  it("requires both Supabase values together", () => {
    expect(() => parseEnv({ NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co" })).toThrow(/or neither/);
  });

  it("requires Supabase and WhatsApp on the production deployment", () => {
    expect(() => parseEnv({ VERCEL_ENV: "production" })).toThrow(/Supabase is required/);
  });

  it("refuses secret-looking names with the public prefix", () => {
    expect(findExposedSecrets({ NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "x", NEXT_PUBLIC_SITE_URL: "x" })).toEqual([
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY",
    ]);
    expect(() => parseEnv({ NEXT_PUBLIC_ADMIN_PASSWORD: "x" })).toThrow(/must not use NEXT_PUBLIC_/);
  });
});
