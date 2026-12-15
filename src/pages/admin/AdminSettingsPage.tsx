import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/services/supabase/client';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToastStore } from '@/stores/toastStore';
import { formatCurrency } from '@/utils/formatters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function AdminSettingsPage() {
  useDocumentTitle('Admin Settings');
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const { data: plans } = useQuery({
    queryKey: ['admin-plans'],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await supabase.from('plans').select('*').order('sort_order');
      if (error) throw error;
      return data;
    },
  });

  const togglePlan = async (id: string, currentActive: boolean) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('plans')
      .update({ is_active: !currentActive })
      .eq('id', id);
    if (error) {
      addToast({ title: 'Update failed', description: error.message, variant: 'error' });
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ['admin-plans'] });
    await queryClient.invalidateQueries({ queryKey: ['public-plans'] });
    addToast({ title: 'Plan visibility updated', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">System &amp; Pricing Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage active subscription plans, credit packages, and retention policies.
        </p>
      </div>

      <Card>
        <CardHeader title="Credit Packs & Plans" subtitle="Toggle plan availability across Pricing & Checkout" />
        <div className="divide-y divide-slate-800/70">
          {(plans ?? []).map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{p.name}</span>
                  <Badge variant={p.is_active ? 'success' : 'neutral'}>
                    {p.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400">
                  {formatCurrency(Number(p.price), p.currency)} &bull; {p.plan_type}
                  {p.credit_amount > 0 ? ` (${p.credit_amount} credits)` : ''}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => togglePlan(p.id, Boolean(p.is_active))}
              >
                {p.is_active ? 'Disable' : 'Enable'}
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
