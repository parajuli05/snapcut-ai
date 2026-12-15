import { Badge } from '@/components/ui/Badge';
import type { ProcessingStatus } from '@/types';

const STATUS_MAP: Record<ProcessingStatus, { label: string; variant: 'info' | 'success' | 'warning' | 'danger' | 'neutral' }> = {
  preparing_upload: { label: 'Preparing upload', variant: 'info' },
  uploading: { label: 'Uploading', variant: 'info' },
  detecting_subject: { label: 'Detecting subject', variant: 'info' },
  removing_background: { label: 'Removing background', variant: 'info' },
  finalizing: { label: 'Finalizing', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
  failed: { label: 'Failed', variant: 'danger' },
  expired: { label: 'Expired', variant: 'neutral' },
};

export function StatusBadge({ status }: { status: ProcessingStatus }) {
  const cfg = STATUS_MAP[status] ?? { label: status, variant: 'neutral' };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
