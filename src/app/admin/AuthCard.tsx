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
    <main className="bg-silk flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-[4px] border border-line bg-pearl p-8 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.6)]">
        <p className="font-display text-2xl tracking-[0.3em]">NAVYARA</p>
        <h1 className="mt-1 text-sm font-medium text-muted">{title}</h1>
        {subtitle && <p className="mt-4 text-sm text-muted">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}

export const inputClass =
  "mt-1.5 w-full rounded-[2px] border border-line bg-cream px-4 py-3 outline-none focus:border-gold";

export const buttonClass =
  "w-full rounded-[2px] bg-silk-deep py-3 text-xs font-semibold uppercase tracking-[0.2em] text-ivory hover:bg-silk disabled:opacity-60";

export function FormMessage({ error, message }: { error?: string; message?: string }) {
  if (error) return <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>;
  if (message) return <p role="status" className="mt-3 text-sm text-whatsapp">{message}</p>;
  return null;
}
