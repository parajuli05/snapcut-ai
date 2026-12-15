import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchAdminAnalyticsData } from '@/services/supabase/queries';
import { Card, CardHeader } from '@/components/ui/Card';
import { Skeleton, ErrorState } from '@/components/ui/States';
import { formatCurrency } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function AdminAnalyticsPage() {
  useDocumentTitle('Admin Analytics');
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: fetchAdminAnalyticsData,
  });

  const stats = useMemo(() => {
    if (!data) return null;

    // Group jobs by YYYY-MM-DD (last 7 days)
    const dailyMap = new Map<string, { ok: number; fail: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
      dailyMap.set(d, { ok: 0, fail: 0 });
    }
    for (const j of data.jobs) {
      const day = j.created_at.slice(0, 10);
      const entry = dailyMap.get(day);
      if (entry) {
        if (j.status === 'failed') entry.fail += 1;
        else entry.ok += 1;
      }
    }

    const dailySeries = Array.from(dailyMap.entries()).map(([day, v]) => ({
      day: day.slice(5),
      total: v.ok + v.fail,
      ok: v.ok,
      fail: v.fail,
    }));

    const captured = data.transactions.filter((t) => t.status === 'captured');
    const subRev = captured
      .filter((t) => t.transaction_type === 'subscription')
      .reduce((acc, t) => acc + Number(t.amount), 0);
    const creditRev = captured
      .filter((t) => t.transaction_type === 'credit_pack')
      .reduce((acc, t) => acc + Number(t.amount), 0);

    const providerCounts = data.jobs.reduce<Record<string, number>>((acc, j) => {
      acc[j.provider] = (acc[j.provider] || 0) + 1;
      return acc;
    }, {});

    return {
      dailySeries,
      maxDaily: Math.max(1, ...dailySeries.map((d) => d.total)),
      subRev,
      creditRev,
      totalJobs30d: data.jobs.length,
      failedJobs30d: data.jobs.filter((j) => j.status === 'failed').length,
      newUsers30d: data.profiles.length,
      providerCounts,
    };
  }, [data]);

  if (isLoading) return <Skeleton className="h-80 w-full" />;
  if (error || !stats) {
    return (
      <ErrorState
        title="Analytics unavailable"
        message={error instanceof Error ? error.message : 'Unable to fetch analytics'}
      />
    );
  }

  const failureRate =
    stats.totalJobs30d > 0 ? ((stats.failedJobs30d / stats.totalJobs30d) * 100).toFixed(1) : '0.0';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Platform Analytics (30 Days)</h1>
        <p className="mt-1 text-sm text-slate-400">
          Computed strictly from real Supabase job, registration, and transaction records.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-xs uppercase text-slate-400">30d Jobs</p>
          <p className="mt-2 text-2xl font-bold text-white">{stats.totalJobs30d}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase text-slate-400">Failure Rate</p>
          <p className="mt-2 text-2xl font-bold text-white">{failureRate}%</p>
        </Card>
        <Card>
          <p className="text-xs uppercase text-slate-400">Subscription Revenue</p>
          <p className="mt-2 text-2xl font-bold text-[#34D399]">{formatCurrency(stats.subRev)}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase text-slate-400">Credit Pack Revenue</p>
          <p className="mt-2 text-2xl font-bold text-[#28C7FF]">{formatCurrency(stats.creditRev)}</p>
        </Card>
      </div>

      <Card>
        <CardHeader title="Daily Processing Volume (Last 7 Days)" />
        <div className="grid grid-cols-7 items-end gap-3 pt-4 h-52">
          {stats.dailySeries.map((d) => {
            const pct = Math.round((d.total / stats.maxDaily) * 100);
            return (
              <div key={d.day} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="text-xs text-slate-300">{d.total}</span>
                <div className="flex w-full max-w-[44px] flex-1 items-end rounded-t-lg bg-slate-900/80 p-1">
                  <div
                    className="w-full rounded-t-md gradient-cta transition-all"
                    style={{ height: `${Math.max(pct, d.total > 0 ? 8 : 2)}%` }}
                    title={`${d.day}: ${d.ok} completed, ${d.fail} failed`}
                  />
                </div>
                <span className="text-xs text-slate-400">{d.day}</span>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <CardHeader title="AI Provider Request Breakdown (30d)" />
        <div className="grid gap-4 sm:grid-cols-3">
          {['removebg', 'clipdrop', 'photoroom'].map((p) => (
            <div key={p} className="rounded-[12px] border border-slate-800 bg-[#060B28] p-4">
              <p className="text-xs uppercase text-slate-400">{p}</p>
              <p className="mt-1 text-xl font-bold text-white">{stats.providerCounts[p] || 0}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
