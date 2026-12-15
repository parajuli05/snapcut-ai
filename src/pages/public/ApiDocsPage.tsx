import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { env } from '@/app/config/env';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function ApiDocsPage() {
  useDocumentTitle('API Documentation', 'Complete REST API reference with cURL and JavaScript examples.');
  const baseUrl = env.n8nBaseUrl || 'https://your-instance.app.n8n.cloud/webhook';

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="info">API v1 Reference</Badge>
          <h1 className="mt-2 text-3xl font-bold text-white">SnapCut AI API Documentation</h1>
          <p className="mt-1 text-sm text-slate-400">
            Base URL: <code className="text-[#28C7FF]">{baseUrl}</code>
          </p>
        </div>
        <Link to="/app/api-keys">
          <Button>Generate API Key</Button>
        </Link>
      </div>

      <Card className="space-y-3">
        <h2 className="text-xl font-semibold text-white">Authentication</h2>
        <p className="text-sm text-slate-300">
          Authenticate every request with an active API key in the{' '}
          <code className="text-[#28C7FF]">Authorization: Bearer sc_live_...</code> header. Revoked
          or malformed keys return <code className="text-red-300">401 Unauthorized</code>.
        </p>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="success">POST</Badge>
          <h2 className="text-lg font-semibold text-white">/v1/remove-background</h2>
        </div>
        <p className="text-sm text-slate-300">
          Accepts <code className="text-sky-300">image_url</code> or{' '}
          <code className="text-sky-300">image_base64</code>, optional{' '}
          <code className="text-sky-300">idempotency_key</code>, and returns the job ID and result
          status.
        </p>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">cURL Example</h3>
        <pre className="overflow-x-auto rounded-[12px] bg-[#020617] p-4 text-xs text-sky-200">
          <code>{`curl -X POST "${baseUrl}/v1/remove-background" \\
  -H "Authorization: Bearer sc_live_your_key_here" \\
  -H "Content-Type: application/json" \\
  -d '{
    "image_url": "https://example.com/shoe.jpg",
    "filename": "shoe.jpg",
    "idempotency_key": "order-1002-shoe"
  }'`}</code>
        </pre>

        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          JavaScript (fetch) Example
        </h3>
        <pre className="overflow-x-auto rounded-[12px] bg-[#020617] p-4 text-xs text-purple-200">
          <code>{`const response = await fetch("${baseUrl}/v1/remove-background", {
  method: "POST",
  headers: {
    "Authorization": "Bearer sc_live_your_key_here",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    image_url: "https://example.com/shoe.jpg",
    idempotency_key: crypto.randomUUID()
  })
});
const data = await response.json();
console.log(data.job_id, data.status, data.result_url);`}</code>
        </pre>
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="info">GET</Badge>
          <h2 className="text-lg font-semibold text-white">/v1/jobs?job_id=&#123;job_id&#125;</h2>
        </div>
        <p className="text-sm text-slate-300">
          Returns job ID, status, timestamps, and error metadata if the job failed.
        </p>
        <pre className="overflow-x-auto rounded-[12px] bg-[#020617] p-4 text-xs text-emerald-200">
          <code>{`{
  "job_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "created_at": "2026-12-14T10:15:00Z",
  "completed_at": "2026-12-14T10:15:03Z",
  "error": null
}`}</code>
        </pre>
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="info">GET</Badge>
          <h2 className="text-lg font-semibold text-white">/v1/usage</h2>
        </div>
        <p className="text-sm text-slate-300">
          Returns total requests, successful requests, failed requests, remaining quota, and current
          usage period.
        </p>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold text-white">File Restrictions, Rate Limits &amp; Errors</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-300">
          <li>Supported formats: JPG, JPEG, PNG, WEBP. Maximum file size: 10 MB; max 5000&times;5000 px.</li>
          <li>Default API rate limit: 60 requests per minute per key.</li>
          <li>
            Error codes: <code className="text-red-300">INVALID_API_KEY</code> (401),{' '}
            <code className="text-red-300">QUOTA_EXCEEDED</code> (402),{' '}
            <code className="text-red-300">MISSING_IMAGE</code> (400),{' '}
            <code className="text-red-300">PROCESSING_FAILED</code> (502, auto-refunded).
          </li>
        </ul>
      </Card>
    </div>
  );
}
