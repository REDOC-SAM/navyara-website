import { readTheme } from "./theme-cookie";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const theme = await readTheme();
  return (
    <div className={`${theme === "dark" ? "admin-dark " : ""}min-h-screen bg-cream text-ink`}>{children}</div>
  );
}
