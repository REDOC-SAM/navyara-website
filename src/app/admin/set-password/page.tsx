"use client";

import { useActionState } from "react";
import { setPassword } from "../auth-actions";
import { AuthCard, FormMessage, buttonClass, inputClass } from "../AuthCard";

/** Reached from an invite or password-reset email (via /auth/confirm). */
export default function SetPasswordPage() {
  const [state, action, pending] = useActionState(setPassword, undefined);
  return (
    <AuthCard title="Choose a password" subtitle="Use at least 12 characters. A short sentence works well.">
      <form action={action}>
        <label className="block text-sm font-medium" htmlFor="password">New password</label>
        <input id="password" name="password" type="password" required minLength={12} autoComplete="new-password" className={inputClass} />
        <label className="mt-4 block text-sm font-medium" htmlFor="confirm">Repeat it</label>
        <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
        <FormMessage {...state} />
        <button disabled={pending} className={`${buttonClass} mt-6`}>
          {pending ? "Saving…" : "Save password"}
        </button>
      </form>
    </AuthCard>
  );
}
