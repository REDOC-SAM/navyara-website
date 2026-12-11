import Link from "next/link";
import { logout } from "./auth-actions";

export function AdminBar() {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/admin" className="font-display text-xl font-semibold">
          Navyara <span className="font-sans text-sm font-normal text-muted">admin</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/admin" className="text-muted hover:text-ink">
            Products
          </Link>
          <Link href="/admin/analytics" className="text-muted hover:text-ink">
            Analytics
          </Link>
          <Link href="/" target="_blank" className="text-muted hover:text-ink">
            View site ↗
          </Link>
          <form action={logout}>
            <button className="text-muted hover:text-ink">Sign out</button>
          </form>
        </div>
      </div>
    </header>
  );
}
