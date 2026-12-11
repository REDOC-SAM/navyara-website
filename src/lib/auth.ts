import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Admin sign-in with one shared password (ADMIN_PASSWORD).
 *
 * - The session cookie is an HMAC signed with SESSION_SECRET and bound to the
 *   password, so it can't be forged, and changing either value signs everyone out.
 * - In production the cookie uses the __Host- prefix: HTTPS-only, this host only.
 * - Repeated wrong passwords from one IP are locked out for 15 minutes.
 */

const isProd = process.env.NODE_ENV === "production";
const COOKIE = isProd ? "__Host-navyara_admin" : "navyara_admin";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

function config() {
  const secret = process.env.SESSION_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be 32+ characters");
  if (!password) throw new Error("ADMIN_PASSWORD is not set");
  if (isProd && password.length < 12) throw new Error("ADMIN_PASSWORD must be 12+ characters");
  return { secret, password };
}

function hmac(value: string) {
  return createHmac("sha256", config().secret).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

function sessionToken(issuedAt: number) {
  return `${issuedAt}.${hmac(`session:${issuedAt}:${hmac(config().password)}`)}`;
}

/* ---------- Login throttling ---------- */

const MAX_FAILURES = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
// Kept in memory per server instance. Enough to stop casual guessing; the strong
// password requirement is the real protection.
const failures = new Map<string, { count: number; until: number }>();

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export type LoginResult = "ok" | "wrong" | "locked";

export async function attemptLogin(password: string): Promise<LoginResult> {
  const ip = await clientIp();
  const now = Date.now();
  const record = failures.get(ip);
  if (record && record.count >= MAX_FAILURES && record.until > now) return "locked";

  // Compare HMACs so timing doesn't reveal the password length.
  const ok = safeEqual(hmac(`pw:${password}`), hmac(`pw:${config().password}`));
  if (!ok) {
    const count = record && record.until > now ? record.count + 1 : 1;
    failures.set(ip, { count, until: now + LOCKOUT_MS });
    return count >= MAX_FAILURES ? "locked" : "wrong";
  }

  failures.delete(ip);
  (await cookies()).set(COOKIE, sessionToken(now), {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
  return "ok";
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const issuedAt = Number(value.split(".")[0]);
  if (!Number.isSafeInteger(issuedAt)) return false;
  if (Date.now() - issuedAt > MAX_AGE_SECONDS * 1000) return false;
  return safeEqual(value, sessionToken(issuedAt));
}

/** Call at the top of every admin page and every admin server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
