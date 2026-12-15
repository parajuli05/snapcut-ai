import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyRound, Copy, RotateCw, Trash2, BookOpen } from 'lucide-react';
import { apiKeyCreateSchema } from '@/schemas';
import { fetchUserApiKeys } from '@/services/supabase/queries';
import { manageApiKey } from '@/services/api/backgroundRemoval';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { useToastStore } from '@/stores/toastStore';
import { formatDateTime } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type FormValues = z.infer<typeof apiKeyCreateSchema>;

export function ApiKeysPage() {
  useDocumentTitle('API Keys', 'Generate, rotate, and revoke SnapCut AI B2B API keys.');
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);
  const [newPlaintextKey, setNewPlaintextKey] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data: keys, isLoading } = useQuery({
    queryKey: ['user-api-keys'],
    queryFn: fetchUserApiKeys,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(apiKeyCreateSchema) });

  const onCreate = async (values: FormValues) => {
    try {
      const res = await manageApiKey({ action: 'create', name: values.name });
      if (res.plaintext_key) {
        setNewPlaintextKey(res.plaintext_key);
      }
      reset();
      await queryClient.invalidateQueries({ queryKey: ['user-api-keys'] });
      addToast({ title: 'API key generated', variant: 'success' });
    } catch (err) {
      addToast({
        title: 'Could not generate API key',
        description: err instanceof Error ? err.message : 'Request failed',
        variant: 'error',
      });
    }
  };

  const handleRotate = async (id: string, name: string) => {
    setBusyId(id);
    try {
      const res = await manageApiKey({ action: 'rotate', key_id: id, name });
      if (res.plaintext_key) setNewPlaintextKey(res.plaintext_key);
      await queryClient.invalidateQueries({ queryKey: ['user-api-keys'] });
      addToast({ title: 'API key rotated', variant: 'success' });
    } catch (err) {
      addToast({
        title: 'Rotation failed',
        description: err instanceof Error ? err.message : 'Request failed',
        variant: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    setBusyId(revokeTarget);
    try {
      await manageApiKey({ action: 'revoke', key_id: revokeTarget });
      await queryClient.invalidateQueries({ queryKey: ['user-api-keys'] });
      addToast({ title: 'API key revoked', variant: 'success' });
      setRevokeTarget(null);
    } catch (err) {
      addToast({
        title: 'Revocation failed',
        description: err instanceof Error ? err.message : 'Request failed',
        variant: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const copyKey = async (value: string) => {
    await navigator.clipboard.writeText(value);
    addToast({ title: 'Copied to clipboard', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Developer API Keys</h1>
          <p className="mt-1 text-sm text-slate-400">
            Keys are SHA-256 hashed at rest. Plaintext secrets are shown only once upon creation.
          </p>
        </div>
        <Link to="/api/docs">
          <Button variant="secondary" size="sm">
            <BookOpen className="h-4 w-4" /> View API Docs
          </Button>
        </Link>
      </div>

      {newPlaintextKey && (
        <Card className="border-emerald-400/40 bg-emerald-500/10">
          <p className="text-sm font-semibold text-emerald-200">
            Save your API key now &mdash; it will not be shown again:
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <code className="flex-1 rounded-lg bg-[#020617] px-3 py-2 font-mono text-xs text-white break-all">
              {newPlaintextKey}
            </code>
            <Button size="sm" onClick={() => copyKey(newPlaintextKey)}>
              <Copy className="h-4 w-4" /> Copy Key
            </Button>
          </div>
        </Card>
      )}

      <Card>
        <CardHeader title="Create New API Key" />
        <form onSubmit={handleSubmit(onCreate)} className="flex flex-wrap items-start gap-3">
          <div className="flex-1 min-w-[240px]">
            <Input
              aria-label="API Key Name"
              placeholder="e.g. Shopify Catalog Pipeline"
              error={errors.name?.message}
              {...register('name')}
            />
          </div>
          <Button type="submit" isLoading={isSubmitting}>
            Generate Key
          </Button>
        </form>
      </Card>

      <Card>
        <CardHeader title="Your API Keys" />
        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : !keys?.length ? (
          <EmptyState
            icon={<KeyRound className="h-6 w-6" />}
            title="No API keys generated"
            description="Create a Bearer API key to integrate SnapCut AI background removal into your app."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4">Name</th>
                  <th className="pb-3 pr-4">Prefix</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Requests</th>
                  <th className="pb-3 pr-4">Last Used</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {keys.map((k) => (
                  <tr key={k.id}>
                    <td className="py-3 pr-4 font-medium text-white">{k.name}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-300">{k.key_prefix}...</td>
                    <td className="py-3 pr-4">
                      <Badge variant={k.status === 'active' ? 'success' : 'neutral'}>
                        {k.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">
                      {k.requests_count} ({k.successful_requests} ok)
                    </td>
                    <td className="py-3 pr-4 text-slate-400">{formatDateTime(k.last_used_at)}</td>
                    <td className="py-3 text-right">
                      {k.status === 'active' ? (
                        <div className="inline-flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            isLoading={busyId === k.id}
                            onClick={() => handleRotate(k.id, k.name)}
                          >
                            <RotateCw className="h-3.5 w-3.5" /> Rotate
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setRevokeTarget(k.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Revoke
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">Revoked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        onOpenChange={(open) => !open && setRevokeTarget(null)}
        title="Revoke API Key?"
        description="Any integrations using this key will immediately receive 401 Unauthorized responses."
        confirmLabel="Revoke Key"
        isLoading={Boolean(busyId)}
        onConfirm={handleRevoke}
      />
    </div>
  );
}
