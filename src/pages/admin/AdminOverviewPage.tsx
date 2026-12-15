import { useQuery } from '@tanstack/react-query';
import { Users, Image, CheckCircle2, XCircle, Crown, IndianRupee } from 'lucide-react';
import { fetchAdminOverview } from '@/services/supabase/queries';
import { Card } from '@/components/ui/Card';
import { Skeleton, ErrorState } from '@/components/ui/States';
import { formatCurrency } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function AdminOverviewPage() {
  useDocumentTitle('Admin Overview');
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: fetchAdminOverview,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Unable to load admin metrics"
        message={error instanceof Error ? error.message : 'Admin RPC unavailable'}
      />
    );
  }

  const cards = [
    { label: 'Total Users', value: data.total_users, sub: `${data.active_users} active`, icon: Users },
    { label: 'New Registrations (7d)', value: data.new_registrations_7d, sub: 'Last 7 days', icon: Users },
    { label: 'Images Processed', value: data.total_images_processed, sub: `${data.today_jobs} today`, icon: Image },
    { label: 'Successful Jobs', value: data.successful_jobs, sub: 'Completed PNGs', icon: CheckCircle2 },
    { label: 'Failed Jobs', value: data.failed_jobs, sub: 'Auto-refunded', icon: XCircle },
    { label: 'Active Pro Subscriptions', value: data.active_pro_subscriptions, sub: 'Monthly recurring', icon: Crown },
    { label: 'Total Revenue', value: formatCurrency(data.total_revenue), sub: `Credits: ${formatCurrency(data.credit_sales)}`, icon: IndianRupee },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
        <p className="mt-1 text-sm text-slate-400">
          Real-time platform metrics directly from Supabase PostgreSQL.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {c.label}
                </span>
                <Icon className="h-4 w-4 text-[#28C7FF]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{c.value}</p>
              <p className="mt-1 text-xs text-slate-400">{c.sub}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
