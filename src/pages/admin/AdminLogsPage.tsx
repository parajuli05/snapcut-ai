import { useQuery } from '@tanstack/react-query';
import { FileWarning } from 'lucide-react';
import { fetchAdminLogs } from '@/services/supabase/queries';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { formatDateTime } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function AdminLogsPage() {
  useDocumentTitle('Workflow & AI Logs');
  const { data: logs, isLoading } = useQuery({
    queryKey: ['admin-logs'],
    queryFn: fetchAdminLogs,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Workflow &amp; AI Monitoring Logs</h1>
        <p className="mt-1 text-sm text-slate-400">
          Sanitized n8n execution diagnostics and cleanup audit events (zero secrets or image binaries).
        </p>
      </div>

      <Card>
        {isLoading ? (
          <Skeleton className="h-44 w-full" />
        ) : !logs?.length ? (
          <EmptyState
            icon={<FileWarning className="h-6 w-6" />}
            title="No workflow logs recorded"
            description="Automated cleanup summaries and error events from n8n appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4">Timestamp</th>
                  <th className="pb-3 pr-4">Workflow</th>
                  <th className="pb-3 pr-4">Severity</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Retry</th>
                  <th className="pb-3">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 pr-4 text-slate-400">{formatDateTime(log.created_at)}</td>
                    <td className="py-3 pr-4 font-medium text-white">{log.workflow_name}</td>
                    <td className="py-3 pr-4">
                      <Badge
                        variant={
                          log.severity === 'critical' || log.severity === 'error'
                            ? 'danger'
                            : log.severity === 'warn'
                              ? 'warning'
                              : 'info'
                        }
                      >
                        {log.severity}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-300">
                      {log.error_code || '—'}
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{log.retry_status}</td>
                    <td className="py-3 text-slate-300">{log.message}</td>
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
