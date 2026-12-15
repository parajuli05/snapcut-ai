import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { History, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchSevenDayHistory } from '@/services/supabase/queries';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { formatDateTime, formatRelativeExpiry } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const PAGE_SIZE = 10;

export function HistoryPage() {
  useDocumentTitle('Upload History', 'View your 7-day image processing history.');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['history', page, status, search],
    queryFn: () => fetchSevenDayHistory({ page, pageSize: PAGE_SIZE, status, search }),
  });

  const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Upload History</h1>
          <p className="mt-1 text-sm text-slate-400">
            Seven-day processing history. Temporary images expire within 24 hours.
          </p>
        </div>
        <Link to="/app/remove-background">
          <Button>New Removal</Button>
        </Link>
      </div>

      <Card>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              aria-label="Search by filename"
              placeholder="Search by filename..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-10"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-[12px] border border-slate-700 bg-[#060B28] px-3 text-sm text-white focus:border-[#28C7FF] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="expired">Expired</option>
            <option value="removing_background">Processing</option>
          </select>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : !data?.rows.length ? (
          <EmptyState
            icon={<History className="h-6 w-6" />}
            title="No matching history records"
            description="Try clearing your filters or upload a new image to get started."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                    <th className="pb-3 pr-4">Filename</th>
                    <th className="pb-3 pr-4">Upload Date</th>
                    <th className="pb-3 pr-4">Dimensions</th>
                    <th className="pb-3 pr-4">Credits</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Download Availability</th>
                    <th className="pb-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {data.rows.map((row) => {
                    const jobId = row.processing_jobs?.[0]?.id;
                    const expiry = formatRelativeExpiry(row.expires_at);
                    const expired = row.is_expired || expiry.expired;
                    return (
                      <tr key={row.id}>
                        <td className="py-3 pr-4 font-medium text-white">{row.original_filename}</td>
                        <td className="py-3 pr-4 text-slate-400">{formatDateTime(row.created_at)}</td>
                        <td className="py-3 pr-4 text-slate-300">
                          {row.image_width}&times;{row.image_height}
                        </td>
                        <td className="py-3 pr-4 text-slate-300">{row.credits_consumed}</td>
                        <td className="py-3 pr-4">
                          <StatusBadge status={expired ? 'expired' : row.processing_status} />
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {expired ? (
                            <span className="text-slate-500">Expired (Deleted)</span>
                          ) : row.processing_status === 'completed' ? (
                            <span className="text-emerald-300">{expiry.label}</span>
                          ) : (
                            <span className="text-slate-400">Unavailable</span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          {jobId ? (
                            <Link
                              to={`/app/jobs/${jobId}`}
                              className="text-xs font-medium text-[#28C7FF] hover:underline"
                            >
                              Open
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

            <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
              <span>
                Page {page} of {totalPages} ({data.count} records)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
