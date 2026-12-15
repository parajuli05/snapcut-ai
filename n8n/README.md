# SnapCut AI — n8n Cloud Workflows

Import each JSON file in `n8n/workflows/` into your n8n Cloud workspace in numeric order (`01` through `09`).

## Required n8n Environment Variables

Configure these variables in n8n Cloud **Settings → Variables** (or encrypted Credentials):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `REMOVEBG_API_KEY`
- `CLIPDROP_API_KEY` (optional fallback)
- `PHOTOROOM_API_KEY` (optional fallback)
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

## Webhook Endpoints Exposed

| Workflow | Method | Path | Purpose |
|---|---|---|---|
| `01-upload-authorization.json` | POST | `/webhook/upload-authorize` | Validate JWT, reserve quota/credit atomically, sign Cloudinary upload |
| `02-image-processing.json` | POST | `/webhook/process-image` | Verify upload ownership, call Remove.bg, store authenticated PNG, finalize/refund |
| `03-processing-status.json` | GET | `/webhook/job-status` | Return job status and short-lived signed Cloudinary delivery URLs |
| `04-razorpay-order-creation.json` | POST | `/webhook/razorpay-create-order` | Create authoritative Razorpay order or schedule subscription cancellation |
| `05-razorpay-webhook.json` | POST | `/webhook/razorpay-webhook` | Verify HMAC-SHA256 webhook signature & grant credits/subscriptions idempotently |
| `06-public-api.json` | POST/GET | `/webhook/v1/*` & `/webhook/api-keys-manage` | B2B Public API (`remove-background`, `jobs`, `usage`) & hashed key management |
| `07-cloudinary-cleanup.json` | Cron | Hourly | Delete expired Cloudinary originals & processed PNGs within 24h |
| `08-metadata-cleanup.json` | Cron | Daily | Expire elapsed Pro subscriptions & purge 7-day non-financial upload metadata |
| `09-error-handling.json` | Error Trigger | Global | Sanitize and log workflow failures to Supabase `system_logs` |

## Security Notes

- Every user-facing webhook validates the caller's Supabase JWT directly against `/auth/v1/user`.
- Razorpay webhook signature verification uses `crypto.timingSafeEqual` against the raw request body.
- Never log secrets, authorization headers, or raw image binaries.
