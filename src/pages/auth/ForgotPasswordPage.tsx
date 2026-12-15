import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { forgotPasswordSchema } from '@/schemas';
import { supabase } from '@/services/supabase/client';
import { env } from '@/app/config/env';
import { AuthShell } from '@/features/authentication/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type FormValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordPage() {
  useDocumentTitle('Forgot Password', 'Request a SnapCut AI password reset link.');
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (values: FormValues) => {
    setErrorMsg(null);
    if (!supabase) {
      setErrorMsg('Password reset service is currently unavailable. Please try again later.');
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${env.appUrl}/reset-password`,
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setSent(true);
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email to receive a password recovery link"
      footer={
        <Link to="/login" className="text-[#28C7FF] hover:underline">
          Return to sign in
        </Link>
      }
    >
      {errorMsg && (
        <div role="alert" className="mb-4 rounded-[12px] border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
          {errorMsg}
        </div>
      )}
      {sent ? (
        <div className="rounded-[12px] border border-emerald-400/30 bg-emerald-500/10 p-4 text-center text-sm text-emerald-200">
          If an account exists for that email, a password reset link has been sent.
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Email Address"
            type="email"
            placeholder="you@company.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Send Reset Link
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
