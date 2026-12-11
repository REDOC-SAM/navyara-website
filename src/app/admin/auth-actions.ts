"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getRole, requireAdminPendingMfa } from "@/lib/auth";
import { env } from "@/lib/env";
import { createSessionClient } from "@/lib/supabase/server";
import { THEME_COOKIE, toTheme, writeThemeCookie } from "./theme-cookie";
import { cookies } from "next/headers";
import { formToObject, loginSchema, mfaCodeSchema, newPasswordSchema, parse } from "@/lib/validation";

/*
 * Sign-in, two-factor and password actions for the admin.
 * Supabase Auth rate-limits sign-in and verification attempts on its side.
 */

export type FormState = { error?: string; message?: string } | undefined;

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const input = parse(loginSchema, formToObject(form));
  if (!input.ok) return { error: input.error };

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword(input.data);
  // Same message for unknown email and wrong password, so accounts can't be probed.
  if (error || !data.user) return { error: "Email or password is incorrect" };

  if ((await getRole(data.user.id)) !== "admin") {
    await supabase.auth.signOut();
    return { error: "This account doesn't have admin access" };
  }
  // Bring this admin's saved light/dark choice to this device.
  await writeThemeCookie(toTheme(data.user.user_metadata?.admin_theme));
  redirect("/admin"); // requireAdmin sends them on to 2FA
}

export async function logout() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  (await cookies()).delete({ name: THEME_COOKIE, path: "/admin" });
  redirect("/admin/login");
}

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const input = parse(z.object({ email: z.email("Enter a valid email") }), formToObject(form));
  if (!input.ok) return { error: input.error };
  const supabase = await createSessionClient();
  await supabase.auth.resetPasswordForEmail(input.data.email, {
    redirectTo: `${env().NEXT_PUBLIC_SITE_URL}/auth/confirm?next=/admin/set-password`,
  });
  // Same answer whether or not the account exists.
  return { message: "If that email has an account, a reset link is on its way." };
}

export async function setPassword(_: FormState, form: FormData): Promise<FormState> {
  const input = parse(newPasswordSchema, formToObject(form));
  if (!input.ok) return { error: input.error };
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { error } = await supabase.auth.updateUser({ password: input.data.password });
  if (error) return { error: error.message };
  redirect("/admin");
}

/* ---------- Two-factor authentication ---------- */

export type EnrollState =
  | { error?: string; factorId?: string; qrCode?: string; secret?: string }
  | undefined;

/** Starts authenticator-app setup and returns the QR code to scan. */
export async function startMfaEnrollment(): Promise<EnrollState> {
  await requireAdminPendingMfa("needs_mfa_setup");
  const supabase = await createSessionClient();

  // Clear half-finished setups so they don't pile up.
  const { data: factors } = await supabase.auth.mfa.listFactors();
  for (const f of factors?.all ?? []) {
    if (f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: `Authenticator ${new Date().toISOString().slice(0, 10)}`,
  });
  if (error) return { error: error.message };
  return { factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret };
}

/** Confirms a 6-digit code: finishes setup, or completes sign-in. */
export async function verifyMfa(_: FormState, form: FormData): Promise<FormState> {
  const input = parse(mfaCodeSchema, formToObject(form));
  if (!input.ok) return { error: input.error };
  const supabase = await createSessionClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/admin/login");

  const { error } = await supabase.auth.mfa.challengeAndVerify(input.data);
  if (error) return { error: "That code didn't work. Check the time on your phone and try again." };
  redirect("/admin");
}
