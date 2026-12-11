import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env } from "../env";

function credentials() {
  const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: key } = env();
  if (!url || !key) throw new Error("Supabase is not configured");
  return { url, key };
}

/**
 * Client acting as the signed-in user, from their session cookie. Row Level
 * Security applies, so it can only do what that user's role allows.
 * Use for everything an admin (or later, a customer) does.
 */
export async function createSessionClient() {
  const { url, key } = credentials();
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components can't set cookies; middleware.ts refreshes the session instead.
        }
      },
    },
  });
}

/** Anonymous client for public reads (the shop). RLS limits it to visible products. */
export function createPublicClient() {
  const { url, key } = credentials();
  return createPlainClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
