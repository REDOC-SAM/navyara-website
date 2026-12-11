"use client";

import { useActionState } from "react";
import { login } from "../actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form action={action} className="w-full max-w-sm rounded-2xl border border-line bg-white p-8">
        <p className="font-display text-3xl font-semibold">Navyara</p>
        <p className="mt-1 text-sm text-muted">Shop admin</p>
        <label className="mt-8 block text-sm font-medium" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="mt-2 w-full rounded-lg border border-line bg-cream px-4 py-3 outline-none focus:border-ink"
        />
        {state?.error && <p className="mt-3 text-sm text-red-700">{state.error}</p>}
        <button
          disabled={pending}
          className="mt-6 w-full rounded-full bg-ink py-3 text-sm font-semibold text-cream disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
