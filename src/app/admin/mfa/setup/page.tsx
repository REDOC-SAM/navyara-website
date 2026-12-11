import type { Metadata } from "next";
import { requireAdminPendingMfa } from "@/lib/auth";
import { AuthCard } from "../../AuthCard";
import { SetupFlow } from "./SetupFlow";

export const metadata: Metadata = { title: "Set up two-factor", robots: { index: false } };

export default async function MfaSetupPage() {
  await requireAdminPendingMfa("needs_mfa_setup");
  return (
    <AuthCard
      title="Set up two-factor sign-in"
      subtitle="Admins need an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password…) as a second step at sign-in."
    >
      <SetupFlow />
    </AuthCard>
  );
}
