import type { Metadata } from "next";
import { requireAdminPendingMfa } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { AuthCard } from "../AuthCard";
import { CodeForm } from "./CodeForm";

export const metadata: Metadata = { title: "Two-factor sign-in", robots: { index: false } };

export default async function MfaPage() {
  await requireAdminPendingMfa("needs_mfa_code");
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.mfa.listFactors();
  const factor = data?.totp.find((f) => f.status === "verified");

  return (
    <AuthCard title="Two-factor sign-in" subtitle="Enter the 6-digit code from your authenticator app.">
      {factor ? <CodeForm factorId={factor.id} /> : <p className="text-sm text-red-700">No authenticator is set up.</p>}
    </AuthCard>
  );
}
