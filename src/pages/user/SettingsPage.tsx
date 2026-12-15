import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { profileUpdateSchema } from '@/schemas';
import { supabase } from '@/services/supabase/client';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type FormValues = z.infer<typeof profileUpdateSchema>;

export function SettingsPage() {
  useDocumentTitle('Account Settings');
  const { profile, user, setProfile } = useAuthStore();
  const addToast = useToastStore((s) => s.addToast);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(profileUpdateSchema),
    values: { fullName: profile?.full_name || '' },
  });

  const onSubmit = async (values: FormValues) => {
    if (!supabase || !user) return;
    const { data, error } = await supabase
      .from('profiles')
      .update({ full_name: values.fullName })
      .eq('id', user.id)
      .select('*')
      .single();

    if (error) {
      addToast({ title: 'Update failed', description: error.message, variant: 'error' });
      return;
    }
    setProfile(data);
    addToast({ title: 'Profile updated', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Account Settings</h1>
        <p className="mt-1 text-sm text-slate-400">Manage your profile information.</p>
      </div>

      <Card className="max-w-xl">
        <CardHeader title="Profile Details" />
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Email" value={profile?.email || user?.email || ''} disabled />
          <Input
            label="Full Name"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <Button type="submit" isLoading={isSubmitting}>
            Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
