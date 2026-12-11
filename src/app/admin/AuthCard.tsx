/** Centered card used by the sign-in, 2FA and password pages. */
export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-8">
        <p className="font-display text-3xl font-semibold">Navyara</p>
        <h1 className="mt-1 text-sm font-medium text-muted">{title}</h1>
        {subtitle && <p className="mt-4 text-sm text-muted">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}

export const inputClass =
  "mt-1.5 w-full rounded-lg border border-line bg-cream px-4 py-3 outline-none focus:border-ink";

export const buttonClass =
  "w-full rounded-full bg-ink py-3 text-sm font-semibold text-cream disabled:opacity-60";

export function FormMessage({ error, message }: { error?: string; message?: string }) {
  if (error) return <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>;
  if (message) return <p role="status" className="mt-3 text-sm text-whatsapp">{message}</p>;
  return null;
}
