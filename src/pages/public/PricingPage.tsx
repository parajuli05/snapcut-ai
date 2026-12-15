import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { fetchPublicPlans } from '@/services/supabase/queries';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton, ErrorState } from '@/components/ui/States';
import { formatCurrency } from '@/utils/formatters';
import { useAuthStore } from '@/stores/authStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function PricingPage() {
  useDocumentTitle('Pricing', 'Free daily quota, Pro Monthly unlimited, and Credit Packs.');
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: plans, isLoading, error } = useQuery({
    queryKey: ['public-plans'],
    queryFn: fetchPublicPlans,
  });

  const handleSelectPlan = (planType: string) => {
    if (!user) {
      navigate('/register');
      return;
    }
    navigate(planType === 'credit_pack' ? '/app/credits' : '/app/billing');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white">Simple, Predictable Pricing</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-300">
          Start free with 5 images per UTC day. Upgrade to Pro Monthly for unlimited standard jobs
          or stock up on non-expiring credit packs.
        </p>
      </div>

      {isLoading ? (
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      ) : error ? (
        <div className="mt-10">
          <ErrorState
            title="Pricing unavailable"
            message="Connect Supabase and run migrations/seed.sql to load live pricing plans."
          />
        </div>
      ) : !plans?.length ? (
        <div className="mt-10">
          <ErrorState
            title="No active plans found"
            message="Seed the Supabase plans table using supabase/seed.sql to display plans."
          />
        </div>
      ) : (
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`flex flex-col justify-between gap-6 ${
                plan.plan_type === 'subscription' ? 'border-sky-400/50 shadow-glow' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white">{plan.name}</h2>
                  {plan.plan_type === 'subscription' && <Badge variant="info">Most Popular</Badge>}
                  {plan.plan_type === 'credit_pack' && (
                    <Badge variant="success">{plan.credit_amount} Credits</Badge>
                  )}
                </div>

                <p className="mt-4 text-3xl font-extrabold text-white">
                  {plan.price === 0 ? 'Free' : formatCurrency(plan.price, plan.currency)}
                  {plan.billing_interval === 'month' && (
                    <span className="text-sm font-normal text-slate-400"> /month</span>
                  )}
                </p>
                <p className="mt-2 text-sm text-slate-400">{plan.description}</p>

                <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={plan.plan_type === 'subscription' ? 'primary' : 'secondary'}
                className="w-full"
                onClick={() => handleSelectPlan(plan.plan_type)}
              >
                {plan.price === 0
                  ? 'Start Free'
                  : plan.plan_type === 'subscription'
                    ? 'Upgrade to Pro'
                    : 'Purchase Credits'}
              </Button>
            </Card>
          ))}
        </div>
      )}

      <p className="mt-10 text-center text-xs text-slate-500">
        All payments are processed securely via Razorpay and verified server-side via signed webhooks.{' '}
        <Link to="/contact" className="text-[#28C7FF] hover:underline">
          Contact sales
        </Link>
      </p>
    </div>
  );
}
