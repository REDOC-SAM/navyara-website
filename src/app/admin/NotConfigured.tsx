import Link from "next/link";
import { AuthCard } from "./AuthCard";

/** Shown in demo mode, when Supabase isn't connected. */
export function NotConfigured() {
  return (
    <AuthCard
      title="Admin unavailable"
      subtitle="The admin needs Supabase for sign-in and storage. Add the Supabase keys from .env.example, then restart. The shop is showing sample products in the meantime."
    >
      <Link href="/" className="text-sm text-gold-deep hover:underline">
        ← Back to the shop
      </Link>
    </AuthCard>
  );
}
