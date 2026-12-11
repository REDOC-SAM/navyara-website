"use client";

import { useActionState, useState } from "react";
import { login, requestPasswordReset } from "../auth-actions";
import { FormMessage, buttonClass, inputClass } from "../AuthCard";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [loginState, loginAction, loggingIn] = useActionState(login, undefined);
  const [resetState, resetAction, resetting] = useActionState(requestPasswordReset, undefined);

  if (mode === "reset") {
    return (
      <form action={resetAction}>
        <label className="block text-sm font-medium" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
        <FormMessage {...resetState} />
        <button disabled={resetting} className={`${buttonClass} mt-6`}>
          {resetting ? "Sending…" : "Send reset link"}
        </button>
        <button type="button" onClick={() => setMode("login")} className="mt-4 w-full text-sm text-muted hover:text-ink">
          Back to sign in
        </button>
      </form>
    );
  }

  return (
    <form action={loginAction}>
      <label className="block text-sm font-medium" htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required autoFocus autoComplete="username" className={inputClass} />
      <label className="mt-4 block text-sm font-medium" htmlFor="password">Password</label>
      <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
      <FormMessage error={loginState?.error ?? initialError} />
      <button disabled={loggingIn} className={`${buttonClass} mt-6`}>
        {loggingIn ? "Signing in…" : "Sign in"}
      </button>
      <button type="button" onClick={() => setMode("reset")} className="mt-4 w-full text-sm text-muted hover:text-ink">
        Forgot password?
      </button>
    </form>
  );
}
