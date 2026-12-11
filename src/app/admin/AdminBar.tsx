import Link from "next/link";
import { logout } from "./auth-actions";

export function AdminBar() {
  return (
    <header className="bg-silk-deep text-cream">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/admin" className="font-display text-xl tracking-[0.3em]">
          NAVYARA <span className="ml-1 font-sans text-[10px] uppercase tracking-[0.3em] text-gold-light">admin</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/admin" className="text-cream/70 hover:text-cream">
            Products
          </Link>
          <Link href="/admin/analytics" className="text-cream/70 hover:text-cream">
            Analytics
          </Link>
          <Link href="/" target="_blank" className="text-cream/70 hover:text-cream">
            View site ↗
          </Link>
          <form action={logout}>
            <button className="text-cream/70 hover:text-cream">Sign out</button>
          </form>
        </div>
      </div>
    </header>
  );
}
