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
6. Run the **Deploy to GitHub Pages** workflow from **Actions** to publish the configured app. The staff login is at `https://avi4748sinha.github.io/AushadhiCare/admin`.

## Deploy to Vercel

1. Import this GitHub repository in Vercel and keep the detected Vite settings: build command `npm run build`, output directory `dist`, and install command `npm install` (or `npm ci`).
2. In the Vercel project, open **Settings → Environment Variables** and add these two variables for **Production** (and Preview/Development too if you want those deployments connected to the same Supabase project):
   - `VITE_SUPABASE_URL`: the Supabase project's URL.
   - `VITE_SUPABASE_ANON_KEY`: the Supabase **anon/public** key. Do not use `service_role`.
3. Redeploy after adding or changing variables; Vite embeds `VITE_` variables into the built browser app, so a redeploy is required. No other Vercel environment variables are needed.
4. The `vercel.json` rewrite lets client-side routes load directly and on refresh. The staff login is at `https://<your-vercel-domain>/admin`.
5. In Supabase, set **Authentication → URL Configuration → Site URL** to your production Vercel URL and add that URL (and any Preview URLs you use) under **Redirect URLs**. This supports Supabase auth flows and email links.
6. Ensure the Supabase SQL setup and administrator user/`app_admins` entry above are complete. Only the configured administrator can sign in; the public anon key is not an admin credential.

For local development, copy `.env.example` to `.env.local` and fill in the same project URL and anon key, then run `npm run dev`.

The anon key is intended for browser use; row-level security in `supabase/setup.sql` makes pharmacy state public-read/admin-write and restricts image uploads to listed administrators. Do not disable RLS or add the service-role key to the site.

Admin changes are saved to the shared database. Public pages refresh shared data periodically, and uploaded pharmacist/medicine images are stored in the public `site-assets` bucket.
