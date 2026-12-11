import Link from "next/link";
import { logout } from "./auth-actions";
import { setAdminTheme } from "./theme";
import { readTheme } from "./theme-cookie";

export async function AdminBar() {
  const theme = await readTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <header className="bg-[#22362c] text-ivory">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/admin" className="font-display text-xl tracking-[0.3em]">
          NAVYARA <span className="ml-1 font-sans text-[10px] uppercase tracking-[0.3em] text-gold-light">admin</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/admin" className="text-ivory/70 hover:text-ivory">
            Products
          </Link>
          <Link href="/admin/analytics" className="text-ivory/70 hover:text-ivory">
            Analytics
          </Link>
          <Link href="/" target="_blank" className="text-ivory/70 hover:text-ivory">
            View site ↗
          </Link>
          <form action={setAdminTheme}>
            <input type="hidden" name="theme" value={next} />
            <button
              className="rounded-[2px] border border-ivory/25 px-2.5 py-1 text-xs text-ivory/80 hover:border-ivory/60 hover:text-ivory"
              aria-label={`Switch to ${next} mode`}
            >
              {next === "dark" ? "☾ Dark" : "☀ Light"}
            </button>
          </form>
          <form action={logout}>
            <button className="text-ivory/70 hover:text-ivory">Sign out</button>
          </form>
        </div>
      </div>
    </header>
  );
}
