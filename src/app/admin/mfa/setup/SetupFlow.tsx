"use client";

import { useActionState } from "react";
import { startMfaEnrollment } from "../../auth-actions";
import { FormMessage, buttonClass } from "../../AuthCard";
import { CodeForm } from "../CodeForm";

export function SetupFlow() {
  const [state, start, pending] = useActionState(startMfaEnrollment, undefined);

  if (!state?.factorId) {
    return (
      <form action={start}>
        <FormMessage error={state?.error} />
        <button disabled={pending} className={buttonClass}>
          {pending ? "Preparing…" : "Start setup"}
        </button>
      </form>
    );
  }

  return (
    <div>
      <p className="text-sm">1. Scan this code with your authenticator app.</p>
      {/* Supabase returns the QR code as an SVG data URL. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={state.qrCode} alt="QR code for your authenticator app" className="mx-auto mt-4 h-48 w-48" />
      <details className="mt-2 text-center text-xs text-muted">
        <summary className="cursor-pointer">Can&apos;t scan? Enter a key instead</summary>
        <code className="mt-2 block break-all rounded bg-sand p-2 text-ink">{state.secret}</code>
      </details>
      <p className="mt-6 text-sm">2. Enter the code it shows.</p>
      <div className="mt-2">
        <CodeForm factorId={state.factorId} label="Finish setup" />
      </div>
    </div>
  );
}
