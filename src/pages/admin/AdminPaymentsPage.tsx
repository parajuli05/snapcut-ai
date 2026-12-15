import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Receipt } from 'lucide-react';
import { fetchAdminPayments } from '@/services/supabase/queries';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function AdminPaymentsPage() {
  useDocumentTitle('Payment Management');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: payments, isLoading } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: fetchAdminPayments,
  });

  const rows = (payments ?? []).filter((p) =>
    statusFilter === 'all' ? true : p.status === statusFilter,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Payment Management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Razorpay orders, webhook-verified captures, failures, and refunds.
          </p>
        </div>

        <select
          aria-label="Filter payments by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-[12px] border border-slate-700 bg-[#060B28] px-3 text-sm text-white"
        >
          <option value="all">All Statuses</option>
          <option value="captured">Captured</option>
          <option value="created">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <Card>
        {isLoading ? (
          <Skeleton className="h-44 w-full" />
        ) : !rows.length ? (
          <EmptyState
            icon={<Receipt className="h-6 w-6" />}
            title="No payment transactions"
            description="Razorpay transactions appear here as users subscribe or buy credit packs."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Order ID</th>
                  <th className="pb-3 pr-4">Payment ID</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {rows.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 pr-4 text-slate-300">{formatDateTime(tx.created_at)}</td>
                    <td className="py-3 pr-4 capitalize text-white">
                      {tx.transaction_type.replace('_', ' ')}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-400">
                      {tx.razorpay_order_id || '—'}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-400">
                      {tx.razorpay_payment_id || '—'}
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
    </div>
  );
}
