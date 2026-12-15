import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, Sparkles, Clock } from 'lucide-react';
import { UploadDropzone } from '@/components/upload/UploadDropzone';
import { useBackgroundRemoval } from '@/features/image-processing/useBackgroundRemoval';
import { fetchDashboardSummary } from '@/services/supabase/queries';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function RemoveBackgroundPage() {
  useDocumentTitle('Remove Background', 'Upload an image and remove its background in one click.');
  const navigate = useNavigate();

  const { data: summary } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: fetchDashboardSummary,
  });

  const { state, processFile, cancelUpload, reset, canCancel, isBusy } = useBackgroundRemoval(
    (jobId) => {
      navigate(`/app/jobs/${jobId}`);
    },
  );

  const hasPro = summary?.subscription?.status === 'active';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Remove Background</h1>
          <p className="mt-1 text-sm text-slate-400">
            One-click AI background removal with transparent PNG output.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {hasPro ? (
            <Badge variant="success">Pro Unlimited Active</Badge>
          ) : (
            <div className="flex items-center gap-2">
              <Badge variant="info">
                Free today: {summary?.daily_free_remaining ?? '—'}/{summary?.daily_free_limit ?? 5}
              </Badge>
              <Badge variant="neutral">Credits: {summary?.purchased_credits ?? '—'}</Badge>
              <Link to="/app/credits">
                <Button variant="secondary" size="sm">
                  Buy Credits
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      <UploadDropzone
        state={state}
        isBusy={isBusy}
        canCancel={canCancel}
        onFileSelected={processFile}
        onCancel={cancelUpload}
        onReset={reset}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4 text-[#28C7FF]" />
            <span>True Transparent PNG</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Preserves crisp alpha transparency and original dimensions without JPEG artifacts.
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <ShieldCheck className="h-4 w-4 text-[#34D399]" />
            <span>Automatic Failure Refunds</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            If AI processing fails, your reserved daily quota or purchased credit is automatically
            refunded.
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <Clock className="h-4 w-4 text-[#C084FC]" />
            <span>24-Hour Privacy Purge</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Original and processed files are stored temporarily and deleted within 24 hours.
          </p>
        </Card>
      </div>
    </div>
  );
}
