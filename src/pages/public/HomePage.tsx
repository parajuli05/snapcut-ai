import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Code2,
  Layers,
  Image as ImageIcon,
  Check,
  UploadCloud,
  ArrowRight,
} from 'lucide-react';
import { BeforeAfterSlider } from '@/components/common/BeforeAfterSlider';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { fetchPublicPlans } from '@/services/supabase/queries';
import { DEFAULT_PUBLIC_PLANS } from '@/constants';
import { formatCurrency } from '@/utils/formatters';
import { useAuthStore } from '@/stores/authStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'One-Click Background Removal',
    desc: 'Upload any product photo, portrait, or graphic and isolate the subject automatically.',
  },
  {
    icon: Layers,
    title: 'High-Resolution PNG Output',
    desc: 'Preserves original dimensions up to 5000×5000 px with crisp alpha transparency.',
  },
  {
    icon: ImageIcon,
    title: 'Multiple Image Formats',
    desc: 'Supports JPG, JPEG, PNG, and WEBP inputs up to 10 MB with strict file integrity checks.',
  },
  {
    icon: Zap,
    title: 'Fast AI Processing',
    desc: 'High-speed cloud processing built to return crisp transparent cutouts in seconds.',
  },
  {
    icon: ShieldCheck,
    title: '24-Hour Temporary Storage',
    desc: 'Private encrypted delivery links with automatic asset deletion within 24 hours.',
  },
  {
    icon: Code2,
    title: 'Developer B2B API',
    desc: 'Integrate background removal into e-commerce catalogs and apps with Bearer API keys.',
  },
];

export function HomePage() {
  useDocumentTitle(
    'Remove Image Backgrounds in One Click',
    'Create clean, transparent images in seconds with AI-powered background removal.',
  );
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: plans } = useQuery({
    queryKey: ['public-plans'],
    queryFn: fetchPublicPlans,
  });

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge variant="info" className="mb-4">
              One-Click AI Background Removal
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
              Remove Image Backgrounds in <span className="gradient-text">One Click.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-300">
              Create clean, transparent images in seconds with AI-powered background removal. No
              editing skills required.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to={user ? '/app/remove-background' : '/register'}>
                <Button size="lg">
                  Remove Background <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/pricing">
                <Button variant="secondary" size="lg">
                  Explore Pricing
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              5 free images every day &bull; Transparent PNG output &bull; 24-hour auto-delete
            </p>
          </div>

          <div className="space-y-4">
            <div className="glass-card p-3 sm:p-4 shadow-glow">
              <BeforeAfterSlider
                beforeSrc="/assets/demo-before.jpg"
                afterSrc="/assets/demo-after.png"
                beforeLabel="Original Studio Photo"
                afterLabel="Transparent PNG"
              />
            </div>

            <button
              type="button"
              onClick={() => navigate(user ? '/app/remove-background' : '/register')}
              className="glass-card flex w-full items-center justify-between gap-4 border border-dashed border-sky-400/40 px-5 py-4 text-left transition hover:border-[#28C7FF]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-[#28C7FF]">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Drop your own image in workspace</p>
                  <p className="text-xs text-slate-400">JPG, PNG, WEBP up to 10 MB</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#28C7FF]">Launch &rarr;</span>
            </button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-800/70 bg-[#04081D]/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white">How It Works</h2>
            <p className="mt-2 text-sm text-slate-400">
              Three streamlined steps from raw photo to transparent PNG.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Upload Your Image',
                desc: 'Drag and drop any JPG, JPEG, PNG, or WEBP up to 10 MB into the secure upload workspace.',
              },
              {
                step: '02',
                title: 'Let AI Remove the Background',
                desc: 'Our cloud AI pipeline isolates the foreground subject and validates true PNG transparency.',
              },
              {
                step: '03',
                title: 'Download Your Transparent Image',
                desc: 'Inspect the interactive before/after slider and download your clean transparent PNG.',
              },
            ].map((item) => (
              <Card key={item.step}>
                <span className="text-xs font-bold tracking-widest text-[#28C7FF]">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">Built for Speed, Quality, and Privacy</h2>
          <p className="mt-2 text-sm text-slate-400">
            Focused exclusively on clean background removal without bloated photo-editor clutter.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title}>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-[#28C7FF]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{f.title}</h3>
                <p className="mt-1.5 text-sm text-slate-400">{f.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Pricing Preview (Loaded from Supabase) */}
      <section className="border-t border-slate-800/70 bg-[#04081D]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white">Transparent Pricing</h2>
              <p className="mt-2 text-sm text-slate-400">
                Start free every day, upgrade to Pro Unlimited, or purchase non-expiring credit packs.
              </p>
            </div>
            <Link to="/pricing">
              <Button variant="secondary" size="sm">
                Compare All Plans
              </Button>
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {(plans && plans.length > 0 ? plans.slice(0, 3) : DEFAULT_PUBLIC_PLANS).map((plan) => (
              <Card key={plan.id} className="flex flex-col justify-between gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                  <p className="mt-2 text-3xl font-bold text-white">
                    {plan.price === 0 ? 'Free' : formatCurrency(plan.price, plan.currency)}
                    {plan.billing_interval === 'month' && (
                      <span className="text-sm font-normal text-slate-400"> /month</span>
                    )}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">{plan.description}</p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-300">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#34D399]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to={user ? '/app/billing' : '/register'}>
                  <Button variant={plan.plan_type === 'subscription' ? 'primary' : 'secondary'} className="w-full">
                    {plan.price === 0 ? 'Start Free' : 'Get Started'}
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Developer API CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Card className="grid items-center gap-8 border-sky-400/25 lg:grid-cols-2">
          <div>
            <Badge variant="info" className="mb-3">
              Developer API
            </Badge>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Automate Cutouts in Your Workflow
            </h2>
            <p className="mt-3 text-sm text-slate-300">
              Connect SnapCut AI directly to your e-commerce store, CMS, or creative pipeline for
              high-volume automated background removal.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/api/docs">
                <Button>Read API Docs</Button>
              </Link>
              <Link to="/api">
                <Button variant="secondary">Explore API</Button>
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { title: 'Simple REST API', desc: 'Remove backgrounds from image URLs or uploads in one request.' },
              { title: 'Instant PNG Delivery', desc: 'Receive transparent PNGs ready for storefronts and apps.' },
              { title: 'Secure API Keys', desc: 'Generate, rotate, and revoke access keys anytime.' },
              { title: 'Usage Tracking', desc: 'Monitor request volume and remaining quota in real time.' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-[12px] border border-slate-800/90 bg-[#060B28]/80 p-4"
              >
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 text-center sm:px-6 lg:px-8">
        <div className="glass-card border-sky-400/30 bg-gradient-to-br from-[#071547] to-[#1D0B54] px-6 py-12 shadow-glow">
          <h2 className="text-3xl font-bold text-white">
            Your Perfect Transparent Image Starts Here.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Start with 5 free background removals daily—no credit card required.
          </p>
          <div className="mt-7">
            <Link to={user ? '/app/remove-background' : '/register'}>
              <Button size="lg">Try SnapCut AI Free</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
