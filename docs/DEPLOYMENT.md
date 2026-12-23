# Deploying ETHERIA on Vercel (Public Test Run — Zero Supabase Required)

ETHERIA is configured for **zero-config public deployment on Vercel** with zero external database, authentication, or API keys required. Player saves and settings persist locally inside each player's browser (`localStorage` + Zod schema validation), while all 94 stylized low-poly `.glb` models serve from Vercel's global Edge CDN with `model/gltf-binary` MIME types and immutable caching.

---

## 1. One-Click Deploy via GitHub + Vercel (Recommended)

1. Go to [vercel.com/new](https://vercel.com/new) and import `jsmilano31-cpu/Etheria`.
2. Vercel automatically detects **Next.js** from `package.json` and `vercel.json`:
   - **Framework Preset:** Next.js
   - **Build Command:** `npm run build`
   - **Install Command:** `npm install`
   - **Output Directory:** `.next` (managed automatically)
   - **Environment Variables:** None required!
3. Click **Deploy** — your public URL (e.g. `https://etheria.vercel.app`) will be live in ~1 minute.

---

## 2. Deploy via Vercel CLI

```bash
vercel login
vercel --prod
```

---

## 3. Optional Environment Variables

Zero environment variables are needed for the public test run. Optional overrides:

| Variable               | Purpose                                                                                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Custom domain URL (e.g. `https://etheria.yourdomain.com`). Automatically resolved from Vercel's `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` if omitted. |
| `NEXT_PUBLIC_APP_ENV`  | `production`, `preview`, or `development` (automatically inferred from `VERCEL_ENV` if omitted).                                                           |

---

## 4. Production Asset, SEO & Security Configuration

Configured in `vercel.json`, `next.config.ts`, `src/app/robots.ts`, and `src/app/sitemap.ts`:

- `/assets/models/*.glb` serves with `Content-Type: model/gltf-binary` and `Cache-Control: public, max-age=31536000, immutable` (total 3D model footprint: **2.43 MB** across 94 CC0/CC-BY 3.0 GLBs).
- Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) applied on all routes.
- Zero Supabase dependencies (`@supabase/supabase-js` removed) — cloud sync can be re-introduced cleanly later via `SaveService.ts`.
