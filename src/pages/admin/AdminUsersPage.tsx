import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Users } from 'lucide-react';
import { fetchAdminUsers, setAdminUserStatus } from '@/services/supabase/queries';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { useToastStore } from '@/stores/toastStore';
import { formatDateTime } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function AdminUsersPage() {
  useDocumentTitle('User Management');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => fetchAdminUsers(search),
  });

  const filtered = (users ?? []).filter((u) =>
    statusFilter === 'all' ? true : u.status === statusFilter,
  );

  const toggleStatus = async (userId: string, nextStatus: 'active' | 'suspended') => {
    setBusyId(userId);
    try {
      await setAdminUserStatus(userId, nextStatus);
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      addToast({ title: `User ${nextStatus}`, variant: 'success' });
    } catch (err) {
      addToast({
        title: 'Action failed',
        description: err instanceof Error ? err.message : 'Unable to update user',
        variant: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">User Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Search profiles, inspect roles, and suspend or reactivate accounts.
        </p>
      </div>

      <Card>
        <div className="mb-5 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              aria-label="Search users"
              placeholder="Search by email or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            aria-label="Filter user status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-[12px] border border-slate-700 bg-[#060B28] px-3 text-sm text-white"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : !filtered.length ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No users found"
            description="No user profiles match the current search filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4">Name</th>
                  <th className="pb-3 pr-4">Email</th>
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Joined</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4 font-medium text-white">{u.full_name || '—'}</td>
                    <td className="py-3 pr-4 text-slate-300">{u.email}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={u.role === 'admin' ? 'info' : 'neutral'}>{u.role}</Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={u.status === 'active' ? 'success' : 'danger'}>
                        {u.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-slate-400">{formatDateTime(u.created_at)}</td>
                    <td className="py-3 text-right">
                      {u.role !== 'admin' && (
                        <Button
                          size="sm"
                          variant={u.status === 'active' ? 'danger' : 'secondary'}
                          isLoading={busyId === u.id}
                          onClick={() =>
                            toggleStatus(u.id, u.status === 'active' ? 'suspended' : 'active')
                          }
                        >
                          {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                        </Button>
                      )}
                    </td>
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
