"use server";

import { requireAdmin } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { toTheme, writeThemeCookie } from "./theme-cookie";

/** Saves the signed-in admin's light/dark choice to their own account. */
export async function setAdminTheme(form: FormData) {
  await requireAdmin();
  const theme = toTheme(form.get("theme"));
  const supabase = await createSessionClient();
  await supabase.auth.updateUser({ data: { admin_theme: theme } });
  await writeThemeCookie(theme);
}
