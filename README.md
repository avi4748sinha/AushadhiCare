# AushadhiCare

Demo pharmacy website built with React and Vite. Public pharmacy information, medicines, profile details, and uploaded images are shared through Supabase.

## Supabase setup

1. Create a Supabase project.
2. In **SQL Editor**, run [`supabase/setup.sql`](supabase/setup.sql).
3. In **Authentication → Users**, create the administrator's email/password account. Copy its user ID, then run this in SQL Editor:

   ```sql
   insert into public.app_admins (user_id)
   values ('PASTE-AUTH-USER-UUID-HERE');
   ```

4. Copy the project URL and the project's **anon/public** API key. Never use or publish the `service_role` key.
5. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Run the **Deploy to GitHub Pages** workflow from **Actions** to publish the configured app.

For local development, copy `.env.example` to `.env.local` and fill in the same project URL and anon key, then run `npm run dev`.

The anon key is intended for browser use; row-level security in `supabase/setup.sql` makes pharmacy state public-read/admin-write and restricts image uploads to listed administrators. Do not disable RLS or add the service-role key to the site.

Admin changes are saved to the shared database. Public pages refresh shared data periodically, and uploaded pharmacist/medicine images are stored in the public `site-assets` bucket.
