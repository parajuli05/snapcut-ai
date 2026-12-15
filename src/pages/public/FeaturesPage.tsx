import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const CAPABILITIES = [
  {
    title: 'Precision Subject Isolation',
    body: 'Accurately separates foreground subjects, hair edges, and product contours from complex backgrounds in seconds.',
  },
  {
    title: 'True Alpha-Channel PNGs',
    body: 'Preserves full transparency and original resolution without flattening cutouts onto white backgrounds.',
  },
  {
    title: 'Encrypted Direct Uploads',
    body: 'Images upload directly over HTTPS using short-lived signed authorizations for speed and security.',
  },
  {
    title: 'Automatic Failure Protection',
    body: 'If an image fails to process, your daily allowance or purchased credit is automatically refunded.',
  },
  {
    title: '24-Hour Auto-Deletion',
    body: 'Original uploads and transparent results are stored temporarily and permanently purged within 24 hours.',
  },
  {
    title: 'Developer-First B2B API',
    body: 'Hashed Bearer tokens, real-time usage telemetry, and idempotent job polling built for production pipelines.',
  },
];

export function FeaturesPage() {
  useDocumentTitle('Features', 'Explore SnapCut AI background removal capabilities.');
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold text-white">Purpose-Built for Background Removal</h1>
        <p className="mt-3 text-slate-300">
          SnapCut AI focuses exclusively on fast, clean background removal with strict privacy and
          reliable billing.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {CAPABILITIES.map((c) => (
          <Card key={c.title}>
            <CheckCircle2 className="mb-3 h-5 w-5 text-[#28C7FF]" />
            <h2 className="text-lg font-semibold text-white">{c.title}</h2>
            <p className="mt-2 text-sm text-slate-400">{c.body}</p>
          </Card>
        ))}
      </div>

      <div className="mt-12">
        <Link to="/app/remove-background">
          <Button size="lg">Launch Upload Workspace</Button>
        </Link>
      </div>
    </div>
  );
}
