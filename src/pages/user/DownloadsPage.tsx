import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download, ExternalLink } from 'lucide-react';
import { fetchSevenDayHistory } from '@/services/supabase/queries';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { formatDateTime, formatRelativeExpiry } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function DownloadsPage() {
  useDocumentTitle('Downloads', 'Access your active transparent PNG downloads.');

  const { data, isLoading } = useQuery({
    queryKey: ['downloads-completed'],
    queryFn: () => fetchSevenDayHistory({ page: 1, pageSize: 25, status: 'completed' }),
  });

  const activeItems = (data?.rows ?? []).filter(
    (r) => !r.is_expired && !formatRelativeExpiry(r.expires_at).expired,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Active Downloads</h1>
        <p className="mt-1 text-sm text-slate-400">
          Completed PNG cutouts available before their 24-hour automatic expiration.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : !activeItems.length ? (
        <EmptyState
          icon={<Download className="h-6 w-6" />}
          title="No active downloads"
          description="Completed images appear here for 24 hours after processing."
          action={
            <Link to="/app/remove-background">
              <Button>Remove a Background</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeItems.map((item) => {
            const jobId = item.processing_jobs?.[0]?.id;
            const expiry = formatRelativeExpiry(item.expires_at);
            return (
              <Card key={item.id} className="flex flex-col justify-between gap-4">
                <div>
                  <h2 className="truncate text-base font-semibold text-white">
                    {item.original_filename}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.image_width}&times;{item.image_height} px &bull; PNG
                  </p>
                  <p className="mt-1 text-xs text-sky-300">{expiry.label}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatDateTime(item.created_at)}</p>
                </div>

                {jobId && (
                  <Link to={`/app/jobs/${jobId}`}>
                    <Button variant="secondary" size="sm" className="w-full">
                      <ExternalLink className="h-4 w-4" />
                      Preview &amp; Download
                    </Button>
                  </Link>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
