import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";

const TYPES: EmailOtpType[] = ["invite", "recovery", "email", "magiclink", "signup", "email_change"];

/**
 * Landing point for links in Supabase emails (admin invite, password reset).
 * Accepts either form:
 *   - Custom templates (needs custom SMTP):
 *     {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=<type>&next=/admin/set-password
 *   - Supabase's default templates, which come back with a one-time `code`
 *     (PKCE). The code only works in the browser that requested the email.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/admin";

  // Only redirect within the admin area, never to another site.
  const safeNext = /^\/admin(\/[\w-]*)*$/.test(next) ? next : "/admin";

  if (tokenHash && type && TYPES.includes(type)) {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  } else if (code) {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  return NextResponse.redirect(new URL("/admin/login?error=link", url.origin));
}
