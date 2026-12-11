import "server-only";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { hasSupabase } from "./env";
import { createSessionClient } from "./supabase/server";

/**
 * Admin access, built on Supabase Auth.
 *
 * - Accounts are invite-only: an admin is invited from the Supabase dashboard and
 *   promoted with `role = 'admin'` in public.profiles (see supabase/schema.sql).
 * - Admins must use two-factor authentication (an authenticator app). The database
 *   enforces this too: write policies require an `aal2` session.
 * - These checks are for routing. The real boundary is Row Level Security, so a
 *   missed check here still can't let anyone write data they shouldn't.
 */

export type Role = "admin" | "customer";

export type AdminStage =
  | { stage: "signed_out" }
  | { stage: "not_admin" }
  | { stage: "needs_mfa_setup"; user: User }
  | { stage: "needs_mfa_code"; user: User }
  | { stage: "ok"; user: User };

export async function getRole(userId: string): Promise<Role | null> {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  return (data?.role as Role | undefined) ?? null;
}

export async function getAdminStage(): Promise<AdminStage> {
  if (!hasSupabase()) return { stage: "signed_out" };
  const supabase = await createSessionClient();

  // getUser() checks the token with Supabase rather than trusting the cookie.
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return { stage: "signed_out" };
  if ((await getRole(user.id)) !== "admin") return { stage: "not_admin" };

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") return { stage: "ok", user };
  if (aal?.nextLevel === "aal2") return { stage: "needs_mfa_code", user };
  return { stage: "needs_mfa_setup", user };
}

const routes = {
  signed_out: "/admin/login",
  not_admin: "/admin/login?error=not_admin",
  needs_mfa_setup: "/admin/mfa/setup",
  needs_mfa_code: "/admin/mfa",
} as const;

/** Call at the top of every admin page and admin server action. */
export async function requireAdmin(): Promise<User> {
  const s = await getAdminStage();
  if (s.stage === "ok") return s.user;
  redirect(routes[s.stage]);
}

/** For the 2FA pages: signed-in admin who hasn't finished 2FA yet. */
export async function requireAdminPendingMfa(expected: "needs_mfa_setup" | "needs_mfa_code") {
  const s = await getAdminStage();
  if (s.stage === expected) return s.user;
  if (s.stage === "ok") redirect("/admin");
  redirect(routes[s.stage]);
}
