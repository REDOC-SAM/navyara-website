"use client";

import { useActionState } from "react";
import { verifyMfa } from "../auth-actions";
import { FormMessage, buttonClass, inputClass } from "../AuthCard";

export function CodeForm({ factorId, label = "Verify" }: { factorId: string; label?: string }) {
  const [state, action, pending] = useActionState(verifyMfa, undefined);
  return (
    <form action={action}>
      <input type="hidden" name="factorId" value={factorId} />
      <label className="block text-sm font-medium" htmlFor="code">6-digit code</label>
      <input
        id="code"
        name="code"
        required
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d{6}"
        maxLength={6}
        className={`${inputClass} text-center text-2xl tracking-[0.5em]`}
      />
      <FormMessage {...state} />
      <button disabled={pending} className={`${buttonClass} mt-6`}>
        {pending ? "Checking…" : label}
      </button>
    </form>
  );
}
