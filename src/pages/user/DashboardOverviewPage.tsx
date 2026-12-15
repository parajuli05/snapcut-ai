import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, Image, Coins, Crown, ArrowRight, History } from 'lucide-react';
import { fetchDashboardSummary, fetchSevenDayHistory } from '@/services/supabase/queries';
import { useAuthStore } from '@/stores/authStore';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton, EmptyState } from '@/components/ui/States';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatDateTime } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function DashboardOverviewPage() {
  useDocumentTitle('Dashboard Overview', 'Track your background removal quota, credits, and activity.');
  const { profile } = useAuthStore();

  const { data: summary, isLoading: sumLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: fetchDashboardSummary,
  });

  const { data: history, isLoading: histLoading } = useQuery({
    queryKey: ['history', 1, 'all', ''],
    queryFn: () => fetchSevenDayHistory({ page: 1, pageSize: 5 }),
  });

  const isPro = summary?.subscription?.status === 'active';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back{profile?.full_name ? `, ${profile.full_name}` : ''}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage your background removals, daily quota, credits, and API access.
          </p>
        </div>

        <Link to="/app/remove-background">
          <Button>
            <Sparkles className="h-4 w-4" />
            Remove Background
          </Button>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Current Plan
            </p>
            <Crown className="h-4 w-4 text-[#C084FC]" />
          </div>
          {sumLoading ? (
            <Skeleton className="mt-3 h-7 w-28" />
          ) : (
            <div className="mt-2 flex items-center gap-2">
              <p className="text-2xl font-bold text-white">
                {isPro ? summary?.subscription?.plan_name || 'Pro Monthly' : 'Free Plan'}
              </p>
              {isPro && <Badge variant="success">Active</Badge>}
            </div>
          )}
          <p className="mt-1 text-xs text-slate-400">
            {isPro ? 'Unlimited standard processing' : '5 free images per UTC day'}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Remaining Free Quota
            </p>
            <Sparkles className="h-4 w-4 text-[#28C7FF]" />
          </div>
          {sumLoading ? (
            <Skeleton className="mt-3 h-7 w-20" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-white">
              {isPro ? 'Unlimited' : `${summary?.daily_free_remaining ?? 0} / ${summary?.daily_free_limit ?? 5}`}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-400">
            Processed today: {summary?.today_processed ?? 0}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Purchased Credits
            </p>
            <Coins className="h-4 w-4 text-[#0EA5FF]" />
          </div>
          {sumLoading ? (
            <Skeleton className="mt-3 h-7 w-16" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-white">{summary?.purchased_credits ?? 0}</p>
          )}
          <p className="mt-1 text-xs text-slate-400">Used after daily free quota</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Total Processed
            </p>
            <Image className="h-4 w-4 text-[#34D399]" />
          </div>
          {sumLoading ? (
            <Skeleton className="mt-3 h-7 w-16" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-white">{summary?.total_processed ?? 0}</p>
          )}
          <p className="mt-1 text-xs text-slate-400">Lifetime completed images</p>
        </Card>
      </div>

      {!isPro && (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-sky-400/30 bg-gradient-to-r from-[#0A1647] to-[#1A1054]">
          <div>
            <h2 className="text-base font-semibold text-white">
              Need unlimited background removals?
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Upgrade to Pro Monthly for unlimited standard jobs, or top up non-expiring credit packs.
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/app/credits">
              <Button variant="secondary" size="sm">
                Buy Credits
              </Button>
            </Link>
            <Link to="/app/billing">
              <Button size="sm">
                Upgrade to Pro <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader
          title="Recent Activity (Last 7 Days)"
          subtitle="Image binaries are automatically deleted after 24 hours."
          action={
            <Link to="/app/history">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          }
        />

        {histLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : !history?.rows.length ? (
          <EmptyState
            icon={<History className="h-6 w-6" />}
            title="No images processed yet"
            description="Upload your first photo to remove its background in one click."
            action={
              <Link to="/app/remove-background">
                <Button size="sm">Upload Image</Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4">File</th>
                  <th className="pb-3 pr-4">Dimensions</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Created</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {history.rows.map((row) => {
                  const jobId = row.processing_jobs?.[0]?.id;
                  return (
                    <tr key={row.id}>
                      <td className="py-3 pr-4 font-medium text-white">{row.original_filename}</td>
                      <td className="py-3 pr-4 text-slate-300">
                        {row.image_width}&times;{row.image_height}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={row.is_expired ? 'expired' : row.processing_status} />
                      </td>
                      <td className="py-3 pr-4 text-slate-400">{formatDateTime(row.created_at)}</td>
                      <td className="py-3 text-right">
                        {jobId ? (
                          <Link
                            to={`/app/jobs/${jobId}`}
                            className="text-xs font-medium text-[#28C7FF] hover:underline"
                          >
                            View
                          </Link>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
