import { Link } from 'react-router-dom';
import { Code2, Shield, Gauge, KeyRound } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function DeveloperApiPage() {
  useDocumentTitle('Developer API', 'B2B AI background removal REST API for agencies and apps.');
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-bold text-white">SnapCut AI Developer API</h1>
        <p className="mt-3 text-lg text-slate-300">
          Add automated one-click background removal to e-commerce stores, CMS pipelines, and design
          tools through our n8n-powered REST API gateway.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/api/docs">
            <Button size="lg">Read API Documentation</Button>
          </Link>
          <Link to="/app/api-keys">
            <Button variant="secondary" size="lg">
              Manage API Keys
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {[
          {
            icon: KeyRound,
            title: 'SHA-256 Hashed Bearer Keys',
            desc: 'Plaintext keys (sc_live_...) are displayed only once upon generation and stored exclusively as cryptographic hashes.',
          },
          {
            icon: Shield,
            title: 'Idempotent Billing Protection',
            desc: 'Pass idempotency_key on POST /v1/remove-background to prevent duplicate charges on network retries.',
          },
          {
            icon: Gauge,
            title: 'Per-Key Rate Limiting & Telemetry',
            desc: 'Track total, successful, and failed requests per API key directly in your dashboard or via GET /v1/usage.',
          },
          {
            icon: Code2,
            title: 'Structured JSON Errors',
            desc: 'Consistent HTTP status codes and machine-readable error codes simplify automated retry handling.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <Icon className="mb-3 h-5 w-5 text-[#28C7FF]" />
              <h2 className="text-lg font-semibold text-white">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-400">{item.desc}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
