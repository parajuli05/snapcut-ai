import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const CAPABILITIES = [
  {
    title: 'Precision Subject Isolation',
    body: 'Powered by Remove.bg with a modular provider interface prepared for ClipDrop and Photoroom fallback.',
  },
  {
    title: 'True Alpha-Channel PNGs',
    body: 'Never flattens transparent backgrounds to white JPEGs. Output dimensions match your original image.',
  },
  {
    title: 'Direct-to-Cloud Uploads',
    body: 'Files stream directly to authenticated Cloudinary storage using short-lived n8n upload signatures.',
  },
  {
    title: 'Atomic Quota & Refund Protection',
    body: 'PostgreSQL row locking ensures concurrent uploads never double-charge and failed jobs auto-refund.',
  },
  {
    title: '24-Hour Automated Cleanup',
    body: 'Hourly n8n cleanup jobs purge original and processed images from Cloudinary within 24 hours.',
  },
  {
    title: 'Developer-First B2B API',
    body: 'SHA-256 hashed Bearer tokens, usage telemetry, and idempotent job polling out of the box.',
  },
];

export function FeaturesPage() {
  useDocumentTitle('Features', 'Explore SnapCut AI background removal capabilities.');
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold text-white">Purpose-Built for Background Removal</h1>
        <p className="mt-3 text-slate-300">
          SnapCut AI focuses 100% on fast, accurate background removal with enterprise-grade privacy
          and billing reliability.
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
