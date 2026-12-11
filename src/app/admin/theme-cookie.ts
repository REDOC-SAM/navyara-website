import "server-only";
import { cookies } from "next/headers";

/*
 * Admin light/dark preference. The source of truth is each admin's own Supabase
 * account (user_metadata.admin_theme), so it follows them to any device. This
 * cookie mirrors it so pages render in the right theme without an extra lookup.
 * It's purely cosmetic and never used for access decisions.
 */

export type AdminTheme = "light" | "dark";
export const THEME_COOKIE = "nv_admin_theme";

export const toTheme = (v: unknown): AdminTheme => (v === "dark" ? "dark" : "light");

export async function readTheme(): Promise<AdminTheme> {
  return toTheme((await cookies()).get(THEME_COOKIE)?.value);
}

export async function writeThemeCookie(theme: AdminTheme) {
  (await cookies()).set(THEME_COOKIE, theme, {
    path: "/admin",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
}
