import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { resetPasswordSchema } from '@/schemas';
import { supabase } from '@/services/supabase/client';
import { AuthShell } from '@/features/authentication/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToastStore } from '@/stores/toastStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type FormValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordPage() {
  useDocumentTitle('Set New Password');
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async (values: FormValues) => {
    setErrorMsg(null);
    if (!supabase) {
      setErrorMsg('Password reset service is currently unavailable. Please try again later.');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    addToast({ title: 'Password updated', description: 'You can now continue in your workspace.', variant: 'success' });
    navigate('/app', { replace: true });
  };

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least 8 characters with an uppercase letter and a number">
      {errorMsg && (
        <div role="alert" className="mb-4 rounded-[12px] border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
          {errorMsg}
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="New Password"
          type="password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm New Password"
          type="password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Update Password
        </Button>
      </form>
    </AuthShell>
  );
}
