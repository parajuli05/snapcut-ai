# SnapCut AI — Production AI Background Removal SaaS

SnapCut AI is a commercial AI-powered image background removal SaaS platform built with **React + Vite + TypeScript**, **Supabase Cloud (Auth + PostgreSQL + RLS)**, **n8n Cloud** automation workflows, **Cloudinary** temporary authenticated image storage, **Remove.bg** AI processing (with modular adapter support for **ClipDrop** and **Photoroom**), and **Razorpay** server-verified billing.

---

## 1. Architecture Overview

```
React + Vite (Vercel)
   │
   ├──► Supabase Cloud (Auth, Google OAuth, PostgreSQL, RLS, Atomic RPCs)
   │
   └──► n8n Cloud Webhooks (JWT Validation, Orchestration, API Gateway, Cron)
           ├──► Cloudinary (Authenticated 24h Temporary Originals & Transparent PNGs)
           ├──► Remove.bg API (Primary AI Background Removal + ClipDrop/Photoroom Adapters)
           └──► Razorpay (Orders API, Server Webhook Verification, Credit/Sub Fulfillment)
```

### Key Architectural Guarantees
- **Zero Custom Backend Server**: All backend orchestration runs via n8n Cloud workflows and Supabase PostgreSQL transactional RPC functions.
- **Zero Frontend Secrets**: Only `VITE_*` public values exist in the React bundle. All service-role keys, Cloudinary secrets, Remove.bg keys, and Razorpay secrets live strictly inside n8n Cloud credentials.
- **24-Hour Image Privacy**: Images are stored as `authenticated` Cloudinary assets and deleted by an hourly n8n cleanup workflow (`07-cloudinary-cleanup.json`) within 24 hours.
- **Atomic Credit & Quota Integrity**: `reserve_processing_entitlement` and `finalize_processing_job` use PostgreSQL row locks (`FOR UPDATE`) and idempotency keys, automatically refunding reserved quotas or credits on AI failure.
- **Server-Verified Payments**: Credits and Pro subscriptions are activated exclusively after n8n verifies Razorpay's HMAC-SHA256 webhook signature (`process_razorpay_webhook_payment`) with `webhook_events` idempotency.

---

## 2. Brand Palette (Derived from Supplied Logo)

Derived from `SnapCut AI Background Remover.png` and `landscape.png`:
- **Deep Indigo / Navy**: `#020617`, `#060B28`, `#151277`
- **Primary Electric Blue**: `#0EA5FF` / `#0240A9`
- **Secondary Cyan**: `#28C7FF` / `#22D3EE`
- **Accent Violet Purple**: `#A45DFF` / `#C084FC`

---

## 3. Local Installation & Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Fill in VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_N8N_BASE_URL, VITE_RAZORPAY_KEY_ID

# 3. Start Vite dev server
npm run dev
```

Available scripts:
- `npm run dev` — Start local Vite development server
- `npm run typecheck` — Run strict TypeScript checking
- `npm run lint` — Run ESLint
- `npm test` — Run automated Vitest tests
- `npm run build` — Typecheck and build production bundle to `dist/`

---

## 4. External Service Setup & Deployment Checklist

### A. Supabase Cloud Setup
1. Create a new Supabase Cloud project.
2. Open **SQL Editor** and run migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_policies.sql`
   - `supabase/migrations/0003_functions_and_triggers.sql`
3. Seed initial plans, credit packs, and settings:
   - `supabase/seed.sql`
4. Enable **Email** and **Google OAuth** under **Authentication → Providers**, and add your production domain + `/verify-email` and `/reset-password` to **URL Configuration → Redirect URLs**.
5. Promote your initial administrator account securely via SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@yourdomain.com';
   ```

### B. Cloudinary Setup
1. Create a Cloudinary account and note `Cloud Name`, `API Key`, and `API Secret`.
2. Ensure **Authenticated** delivery mode is enabled in Cloudinary Security settings so private assets require signed URLs.

### C. Remove.bg (and Optional ClipDrop / Photoroom)
1. Generate an API key in Remove.bg (`REMOVEBG_API_KEY`).
2. Optionally configure `CLIPDROP_API_KEY` or `PHOTOROOM_API_KEY` for provider failover.

### D. Razorpay Setup
1. Obtain `Key ID` (`VITE_RAZORPAY_KEY_ID` / `RAZORPAY_KEY_ID`) and `Key Secret` (`RAZORPAY_KEY_SECRET`).
2. Create a Webhook in Razorpay Dashboard pointing to:
   `https://your-instance.app.n8n.cloud/webhook/razorpay-webhook`
3. Subscribe to `payment.captured` and `order.paid` events and save the webhook secret into n8n as `RAZORPAY_WEBHOOK_SECRET`.
4. Confirm your Razorpay account supports your configured billing currency (`INR` by default in `seed.sql`).

### E. n8n Cloud Setup
1. Import all 9 JSON files from `n8n/workflows/` (`01` through `09`).
2. Configure all server-side environment variables listed in `n8n/README.md`.
3. Activate every workflow, including the hourly Cloudinary cleanup (`07`), daily metadata cleanup (`08`), and centralized error workflow (`09`).

### F. Vercel Frontend Deployment
1. Push repository to GitHub.
2. Import repository into Vercel (Framework Preset: **Vite**).
3. Add only `VITE_*` variables (`VITE_APP_NAME`, `VITE_APP_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_N8N_BASE_URL`, `VITE_RAZORPAY_KEY_ID`).
4. Deploy. `vercel.json` configures SPA rewrites and security headers automatically.

---

## 5. Testing & End-to-End Verification

Automated tests cover image magic-byte & size/dimension validation, Zod auth schemas, role-based protected routing, upload dropzone progress/cancellation, before/after comparison slider, SQL schema/RLS/atomic RPC presence, and n8n workflow integrity.

Before declaring production readiness on a live deployment:
1. Run `npm test && npm run typecheck && npm run build`.
2. Verify end-to-end flows against your live Supabase, n8n Cloud, Cloudinary, Remove.bg, and Razorpay **Test Mode** credentials:
   - Registration, email verification, Google OAuth, password reset.
   - Upload → Remove.bg processing → transparent PNG download → 5/day quota enforcement → auto-refund on forced failure.
   - Razorpay test checkout → webhook verification → credit balance / Pro activation → duplicate webhook idempotency.
   - Public API `POST /v1/remove-background`, `GET /v1/jobs`, `GET /v1/usage`, key rotation & revocation.
   - Hourly Cloudinary 24-hour deletion and `/admin` role protection.

---

## 6. Troubleshooting

- **"Supabase is not configured"**: Ensure `.env.local` (or Vercel Env Vars) defines `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- **Upload fails at authorization (`401` / `403`)**: Check that `VITE_N8N_BASE_URL` points to your active n8n Cloud webhook URL and n8n has `SUPABASE_SERVICE_ROLE_KEY` configured.
- **Payment completes in Razorpay modal but credits don't update**: Verify the Razorpay webhook URL (`.../webhook/razorpay-webhook`) is active and `RAZORPAY_WEBHOOK_SECRET` matches Razorpay Dashboard.
- **Image shows Expired**: Temporary assets are automatically deleted after 24 hours per SnapCut AI's privacy policy.
