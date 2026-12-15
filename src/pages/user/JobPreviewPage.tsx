import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download, ArrowLeft, Clock, Image as ImageIcon, RefreshCw } from 'lucide-react';
import { fetchJobStatus } from '@/services/api/backgroundRemoval';
import { BeforeAfterSlider } from '@/components/common/BeforeAfterSlider';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton, ErrorState } from '@/components/ui/States';
import { formatDateTime, formatRelativeExpiry } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function JobPreviewPage() {
  const { id } = useParams<{ id: string }>();
  useDocumentTitle('Processing Result', 'Inspect and download your transparent PNG.');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['job-status', id],
    queryFn: () => fetchJobStatus(id!),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (!status || ['completed', 'failed', 'expired'].includes(status)) return false;
      return 1500;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[420px] w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Could not load processing job"
        message={error instanceof Error ? error.message : 'Job not found'}
        action={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4" /> Retry
            </Button>
            <Link to="/app/remove-background">
              <Button>Upload New Image</Button>
            </Link>
          </div>
        }
      />
    );
  }

  const upload = data.upload;
  const expiry = upload?.expires_at ? formatRelativeExpiry(upload.expires_at) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/app/history">
            <Button variant="ghost" size="icon" aria-label="Back to history">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-white">
                {upload?.original_filename || `Job ${data.job_id.slice(0, 8)}`}
              </h1>
              <StatusBadge status={data.status} />
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Job ID: {data.job_id} &bull; Output Format: PNG (Alpha Transparency)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/app/remove-background">
            <Button variant="secondary">Process Another Image</Button>
          </Link>
          {data.status === 'completed' && !data.is_expired && data.download_url && (
            <a
              href={data.download_url}
              download={`snapcut-${upload?.original_filename?.replace(/\.[^.]+$/, '') || 'result'}.png`}
            >
              <Button>
                <Download className="h-4 w-4" />
                Download Transparent PNG
              </Button>
            </a>
          )}
        </div>
      </div>

      {data.is_expired || data.status === 'expired' ? (
        <Card className="border-amber-400/30 p-8 text-center">
          <Clock className="mx-auto h-10 w-10 text-amber-300" />
          <h2 className="mt-3 text-lg font-semibold text-white">Image Expired &amp; Deleted</h2>
          <p className="mt-1.5 text-sm text-slate-400">
            For your privacy, temporary image assets are automatically deleted from Cloudinary within
            24 hours. Upload a new image to process again.
          </p>
          <div className="mt-5">
            <Link to="/app/remove-background">
              <Button>Remove Another Background</Button>
            </Link>
          </div>
        </Card>
      ) : data.status === 'failed' ? (
        <ErrorState
          title="Background removal failed"
          message={
            data.error_message ||
            'The AI provider could not process this image. Your quota or credit was automatically refunded.'
          }
          action={
            <Link to="/app/remove-background">
              <Button>Try Another Image</Button>
            </Link>
          }
        />
      ) : data.status === 'completed' && data.original_url && data.processed_url ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <BeforeAfterSlider beforeSrc={data.original_url} afterSrc={data.processed_url} />
          </div>
          <Card className="space-y-4">
            <h2 className="text-base font-semibold text-white">Asset Details</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-400">Dimensions</dt>
                <dd className="font-medium text-white">
                  {upload ? `${upload.image_width} × ${upload.image_height} px` : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Output Format</dt>
                <dd className="font-medium text-white">PNG (Transparent)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Processing Time</dt>
                <dd className="font-medium text-white">
                  {upload?.processing_time_ms ? `${(upload.processing_time_ms / 1000).toFixed(2)}s` : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Created</dt>
                <dd className="font-medium text-white">{formatDateTime(upload?.created_at)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Auto-Deletion</dt>
                <dd className="font-medium text-sky-300">{expiry?.label ?? 'Within 24 hours'}</dd>
              </div>
            </dl>

            {data.download_url && (
              <a
                href={data.download_url}
                download={`snapcut-${upload?.original_filename?.replace(/\.[^.]+$/, '') || 'result'}.png`}
                className="block pt-2"
              >
                <Button className="w-full">
                  <Download className="h-4 w-4" />
                  Download PNG
                </Button>
              </a>
            )}
          </Card>
        </div>
      ) : (
        <Card className="p-10 text-center">
          <ImageIcon className="mx-auto h-10 w-10 animate-pulse text-[#28C7FF]" />
          <h2 className="mt-3 text-lg font-semibold text-white">AI Processing in Progress</h2>
          <p className="mt-1 text-sm text-slate-400">
            Current stage: <span className="text-sky-300">{data.status.replace('_', ' ')}</span>
          </p>
        </Card>
      )}
    </div>
  );
}
