import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Coins, Check } from 'lucide-react';
import {
  fetchCreditLedger,
  fetchDashboardSummary,
  fetchPublicPlans,
} from '@/services/supabase/queries';
import { openRazorpayCheckout } from '@/services/razorpay/checkout';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { useToastStore } from '@/stores/toastStore';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function CreditsPage() {
  useDocumentTitle('Credits & Ledger', 'Purchase credit packs and audit your credit ledger.');
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);
  const [buyingSlug, setBuyingSlug] = useState<string | null>(null);

  const { data: summary } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: fetchDashboardSummary,
  });

  const { data: plans, isLoading: plansLoading } = useQuery({
    queryKey: ['public-plans'],
    queryFn: fetchPublicPlans,
  });

  const { data: ledger, isLoading: ledgerLoading } = useQuery({
    queryKey: ['credit-ledger'],
    queryFn: fetchCreditLedger,
  });

  const packs = (plans ?? []).filter((p) => p.plan_type === 'credit_pack');

  const handleBuyPack = async (slug: string) => {
    setBuyingSlug(slug);
    try {
      await openRazorpayCheckout(slug, {
        onDismiss: () => setBuyingSlug(null),
        onSuccessPendingWebhook: () => {
          setBuyingSlug(null);
          addToast({
            title: 'Payment received',
            description: 'Credits will be added as soon as Razorpay webhook verification finishes.',
            variant: 'info',
          });
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
            queryClient.invalidateQueries({ queryKey: ['credit-ledger'] });
          }, 3000);
        },
        onError: (msg) => {
          setBuyingSlug(null);
          addToast({ title: 'Payment error', description: msg, variant: 'error' });
        },
      });
    } catch (err) {
      setBuyingSlug(null);
      addToast({
        title: 'Checkout failed',
        description: err instanceof Error ? err.message : 'Unable to start Razorpay checkout',
        variant: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Credits &amp; Usage Ledger</h1>
          <p className="mt-1 text-sm text-slate-400">
            Free daily allowance (5/UTC day) is always consumed before purchased credits.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="info">
            Daily Free Remaining: {summary?.daily_free_remaining ?? 0}/5
          </Badge>
          <Badge variant="success">Purchased Credits: {summary?.purchased_credits ?? 0}</Badge>
        </div>
      </div>

      {/* Credit Packs */}
      <div className="grid gap-4 md:grid-cols-3">
        {plansLoading ? (
          <>
            <Skeleton className="h-56" />
            <Skeleton className="h-56" />
            <Skeleton className="h-56" />
          </>
        ) : (
          packs.map((pack) => (
            <Card key={pack.id} className="flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white">{pack.name}</h2>
                  <Badge variant="info">{pack.credit_amount} Credits</Badge>
                </div>
                <p className="mt-2 text-3xl font-bold text-white">
                  {formatCurrency(pack.price, pack.currency)}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">{pack.description}</p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
                  {pack.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#28C7FF]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                className="w-full"
                isLoading={buyingSlug === pack.slug}
                onClick={() => handleBuyPack(pack.slug)}
              >
                Buy {pack.credit_amount} Credits
              </Button>
            </Card>
          ))
        )}
      </div>

      {/* Immutable Ledger */}
      <Card>
        <CardHeader title="Credit Ledger" subtitle="Immutable audit trail of every reservation, refund, and purchase" />
        {ledgerLoading ? (
          <Skeleton className="h-36 w-full" />
        ) : !ledger?.length ? (
          <EmptyState
            icon={<Coins className="h-6 w-6" />}
            title="No ledger entries yet"
            description="Every image processed or credit purchased is recorded here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Event</th>
                  <th className="pb-3 pr-4">Description</th>
                  <th className="pb-3 text-right">Credits Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {ledger.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4 text-slate-400">{formatDateTime(item.created_at)}</td>
                    <td className="py-3 pr-4 capitalize text-slate-200">
                      {item.transaction_type.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{item.description}</td>
                    <td
                      className={`py-3 text-right font-semibold ${
                        item.amount > 0
                          ? 'text-[#34D399]'
                          : item.amount < 0
                            ? 'text-amber-300'
                            : 'text-slate-400'
                      }`}
                    >
                      {item.amount > 0 ? `+${item.amount}` : item.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
