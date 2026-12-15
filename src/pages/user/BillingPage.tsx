import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Check, RefreshCw } from 'lucide-react';
import {
  fetchDashboardSummary,
  fetchPublicPlans,
  fetchUserTransactions,
} from '@/services/supabase/queries';
import {
  cancelActiveSubscription,
  openRazorpayCheckout,
} from '@/services/razorpay/checkout';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { useToastStore } from '@/stores/toastStore';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function BillingPage() {
  useDocumentTitle('Billing & Subscription', 'Manage your SnapCut AI Pro subscription and payment receipts.');
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);
  const [payingSlug, setPayingSlug] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const { data: summary, isLoading: sumLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: fetchDashboardSummary,
  });

  const { data: plans } = useQuery({
    queryKey: ['public-plans'],
    queryFn: fetchPublicPlans,
  });

  const { data: transactions, isLoading: txLoading } = useQuery({
    queryKey: ['user-transactions'],
    queryFn: fetchUserTransactions,
  });

  const proPlan = plans?.find((p) => p.plan_type === 'subscription');
  const activeSub = summary?.subscription;

  const handleUpgrade = async (slug: string) => {
    setPayingSlug(slug);
    try {
      await openRazorpayCheckout(slug, {
        onDismiss: () => setPayingSlug(null),
        onSuccessPendingWebhook: () => {
          setPayingSlug(null);
          addToast({
            title: 'Payment submitted',
            description: 'Confirming webhook signature with Razorpay. Your plan updates automatically.',
            variant: 'info',
          });
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
            queryClient.invalidateQueries({ queryKey: ['user-transactions'] });
          }, 3000);
        },
        onError: (msg) => {
          setPayingSlug(null);
          addToast({ title: 'Payment error', description: msg, variant: 'error' });
        },
      });
    } catch (err) {
      setPayingSlug(null);
      addToast({
        title: 'Checkout failed',
        description: err instanceof Error ? err.message : 'Unable to start Razorpay checkout',
        variant: 'error',
      });
    }
  };

  const handleCancelSubscription = async () => {
    setCancelling(true);
    try {
      const res = await cancelActiveSubscription();
      addToast({ title: 'Subscription updated', description: res.message, variant: 'success' });
      await queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setCancelOpen(false);
    } catch (err) {
      addToast({
        title: 'Cancellation failed',
        description: err instanceof Error ? err.message : 'Could not update subscription',
        variant: 'error',
      });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Billing &amp; Subscription</h1>
          <p className="mt-1 text-sm text-slate-400">
            Secure server-verified payments via Razorpay.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
            queryClient.invalidateQueries({ queryKey: ['user-transactions'] });
          }}
        >
          <RefreshCw className="h-4 w-4" /> Refresh Status
        </Button>
      </div>

      {/* Current Subscription */}
      <Card>
        <CardHeader
          title="Current Subscription"
          action={
            activeSub?.status === 'active' ? (
              <Badge variant="success">Active</Badge>
            ) : (
              <Badge variant="neutral">Free Tier</Badge>
            )
          }
        />

        {sumLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : activeSub?.status === 'active' ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 text-sm">
              <p className="text-lg font-semibold text-white">{activeSub.plan_name}</p>
              <p className="text-slate-400">
                Period ends: {formatDateTime(activeSub.current_period_end)}
              </p>
              {activeSub.cancel_at_period_end && (
                <p className="text-xs text-amber-300">
                  Cancellation scheduled at end of current billing period.
                </p>
              )}
            </div>
            {!activeSub.cancel_at_period_end && (
              <Button variant="danger" size="sm" onClick={() => setCancelOpen(true)}>
                Cancel Subscription
              </Button>
            )}
          </div>
        ) : proPlan ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-base font-semibold text-white">
                {proPlan.name} &mdash; {formatCurrency(proPlan.price, proPlan.currency)}/month
              </p>
              <ul className="mt-2 space-y-1 text-xs text-slate-300">
                {proPlan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#34D399]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Button
              isLoading={payingSlug === proPlan.slug}
              onClick={() => handleUpgrade(proPlan.slug)}
            >
              Upgrade to Pro Monthly
            </Button>
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            Subscription plans are currently unavailable. Please refresh or contact support.
          </p>
        )}
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader title="Payment History" subtitle="All Razorpay orders and verified captures" />
        {txLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : !transactions?.length ? (
          <EmptyState
            icon={<CreditCard className="h-6 w-6" />}
            title="No payments yet"
            description="Your subscription and credit pack transactions will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Order / Payment ID</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 pr-4 text-slate-300">{formatDateTime(tx.created_at)}</td>
                    <td className="py-3 pr-4 capitalize text-white">
                      {tx.transaction_type.replace('_', ' ')}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-400">
                      {tx.razorpay_payment_id || tx.razorpay_order_id || tx.id.slice(0, 8)}
                    </td>
                    <td className="py-3 pr-4 font-medium text-white">
                      {formatCurrency(tx.amount, tx.currency)}
                    </td>
                    <td className="py-3">
                      <Badge
                        variant={
                          tx.status === 'captured'
                            ? 'success'
                            : tx.status === 'failed'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {tx.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel Pro Monthly?"
        description="You will keep unlimited access until the end of your current billing period, after which your account returns to the 5/day Free plan."
        confirmLabel="Confirm Cancellation"
        isLoading={cancelling}
        onConfirm={handleCancelSubscription}
      />
    </div>
  );
}
