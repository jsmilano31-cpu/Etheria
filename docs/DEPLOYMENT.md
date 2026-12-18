# Deploying ETHERIA on Vercel

ETHERIA is configured for zero-friction deployment on **Vercel** with aggressive Edge CDN caching for all 3D GLB assets (`public/assets/models/*`), automatic preview/production URL resolution (`VERCEL_URL` / `NEXT_PUBLIC_VERCEL_URL`), and optional Supabase cloud persistence.

---

## 1. Quick Deploy via GitHub + Vercel (Recommended)

1. Push this repository to GitHub, GitLab, or Bitbucket:
   ```bash
   git init
   git add .
   git commit -m "Initial ETHERIA MVP release"
   ```
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel automatically detects **Next.js** from `package.json` and `vercel.json`:
   - **Build Command:** `npm run build`
   - **Install Command:** `npm install`
   - **Output Directory:** `.next` (managed automatically)
4. Click **Deploy**. ETHERIA works immediately in **Guest Local Save mode** with zero required secrets!

---

## 2. Quick Deploy via Vercel CLI

```bash
npx vercel
# Follow the prompts to link your Vercel account & project, then deploy production:
npx vercel --prod
```

---

## 3. Environment Variables (Optional / Production)

In **Vercel Project Settings -> Environment Variables**:

| Variable                        | Required?              | Purpose                                                                                                                                             |
| ------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`          | Optional               | Custom domain URL (e.g. `https://etheria.yourdomain.com`). If omitted, ETHERIA automatically uses Vercel's `VERCEL_URL` / `NEXT_PUBLIC_VERCEL_URL`. |
| `NEXT_PUBLIC_APP_ENV`           | Optional               | `production`, `preview`, or `development` (automatically inferred from `NEXT_PUBLIC_VERCEL_ENV` if unset).                                          |
| `NEXT_PUBLIC_SUPABASE_URL`      | Optional (Cloud Saves) | Your Supabase project URL (`https://<ref>.supabase.co`).                                                                                            |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional (Cloud Saves) | Your Supabase public anonymous/publishable key.                                                                                                     |

> **Security Note:** Never add `SUPABASE_SERVICE_ROLE_KEY` with a `NEXT_PUBLIC_` prefix.

---

## 4. Enabling Supabase Cloud Saves (Optional)

1. Create a free Supabase project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/migrations/20261219000001_initial_etheria_schema.sql` (creates all five player tables and strict `auth.uid()` Row Level Security policies).
3. Under **Authentication -> URL Configuration**, add your Vercel production URL (e.g. `https://your-etheria.vercel.app`) to **Site URL** and **Redirect URLs**.
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel Environment Variables and redeploy.

---

## 5. Production Asset & Header Configuration

Configured in both `vercel.json` and `next.config.ts`:

- `/assets/models/*` serves with `Cache-Control: public, max-age=31536000, immutable` for instant repeat loads from Vercel's global CDN (total 3D model footprint: **2.03 MB** across 71 CC0 GLBs).
- Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) applied on all routes.
