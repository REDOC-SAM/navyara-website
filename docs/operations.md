# Operations runbook

How to set up and run the production site. Written for whoever maintains it next.

## 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com). Region: **South Asia (Mumbai)**.
2. **SQL Editor → New query**, paste [`supabase/schema.sql`](../supabase/schema.sql), and run it.
3. **Authentication → Sign In / Providers → Email**:
   - Turn **off** "Allow new users to sign up". Phase 1 is invite-only. Turn it back on in
     Phase 2, when customer accounts arrive; new users are always created as `customer`.
   - Minimum password length: **12**.
4. **Authentication → Multi-Factor**: make sure **TOTP (authenticator app)** is enabled.
5. **Authentication → URL Configuration**: set Site URL to the live address, for example
   `https://navyara.in`. Add the `*.vercel.app` preview address to Redirect URLs.
6. **Authentication → Email Templates** (only editable once custom SMTP is set up; Supabase's
   built-in sender only emails members of your Supabase team, a few per hour). The default
   templates already work for password resets. With custom SMTP, point the **Invite user** and
   **Reset password** templates at the app's confirm route:

   ```html
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/admin/set-password">Accept invite</a>
   ```

   Use `type=recovery` in the reset-password template.

7. **Project Settings → API**: copy the Project URL and the **anon** key into Vercel. Never put the
   `service_role` key in the app.

## 2. Add an admin

1. **Authentication → Users → Invite user**, and enter the owner's email.
2. In the SQL Editor:

   ```sql
   update public.profiles set role = 'admin' where email = 'owner@example.com';
   ```

3. The owner clicks the invite link, chooses a password, and sets up an authenticator app at first
   sign-in. Until that's done, the database refuses their writes.

To remove an admin, set `role = 'customer'` or delete the user.

## 3. Vercel

1. Import the GitHub repository.
2. Add the variables from [`.env.example`](../.env.example) for **Production** and **Preview**.
3. Every push to `main` deploys production, and every pull request gets a preview URL.
4. Custom domain: **Settings → Domains**, follow the DNS steps, then update `NEXT_PUBLIC_SITE_URL`
   and the Supabase Site URL.

## 4. Recovering access

- **Owner lost their phone (2FA):** in Supabase, **Authentication → Users → user → Factors**, delete the
  factor. They will be asked to set up a new authenticator at next sign-in.
- **Forgotten password:** the "Forgot password?" link on `/admin/login` emails a reset link.
- **Suspected compromise:** delete the user's sessions in Supabase, reset their password, remove
  and re-add their 2FA factor, and review recent product changes.
