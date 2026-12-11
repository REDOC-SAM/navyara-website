import type { Metadata } from "next";
import { hasSupabase } from "@/lib/env";
import { AuthCard } from "../AuthCard";
import { NotConfigured } from "../NotConfigured";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

const errors: Record<string, string> = {
  not_admin: "This account doesn't have admin access.",
  link: "That link is invalid or has expired. Ask for a new one.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!hasSupabase()) return <NotConfigured />;
  const { error } = await searchParams;
  return (
    <AuthCard title="Shop admin">
      <LoginForm initialError={error ? errors[error] : undefined} />
    </AuthCard>
  );
}
