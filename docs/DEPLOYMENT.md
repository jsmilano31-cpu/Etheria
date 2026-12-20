# Deploying ETHERIA on Vercel

ETHERIA is configured for zero-config deployment on **Vercel** with aggressive Edge CDN caching for all 3D GLB assets (`public/assets/models/*`), automatic preview/production URL resolution (`VERCEL_URL` / `NEXT_PUBLIC_VERCEL_URL`), and immediate local browser save persistence.

---

## 1. Quick Deploy via GitHub + Vercel (Recommended)

1. Go to [vercel.com/new](https://vercel.com/new) and import `jsmilano31-cpu/Etheria`.
2. Vercel automatically detects **Next.js** from `package.json` and `vercel.json`:
   - **Build Command:** `npm run build`
   - **Install Command:** `npm install`
   - **Output Directory:** `.next` (managed automatically)
3. Click **Deploy** — **no environment variables are required!**

---

## 2. Quick Deploy via Vercel CLI

```bash
npx vercel
# Follow prompts to link project, then deploy production:
npx vercel --prod
```

---

## 3. Optional Environment Variables

None are required to run on Vercel. You may optionally set:

| Variable               | Purpose                                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Custom domain URL (e.g. `https://etheria.yourdomain.com`). Automatically uses Vercel's deployment URL if omitted. |
| `NEXT_PUBLIC_APP_ENV`  | `production`, `preview`, or `development` (automatically inferred from `NEXT_PUBLIC_VERCEL_ENV` if omitted).      |

---

## 4. Production Asset & Header Configuration

Configured in both `vercel.json` and `next.config.ts`:

- `/assets/models/*` serves with `Cache-Control: public, max-age=31536000, immutable` for fast repeat loads from Vercel's global Edge CDN (total 3D model footprint: **2.03 MB** across 71 CC0 GLBs).
- Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) applied on all routes.
