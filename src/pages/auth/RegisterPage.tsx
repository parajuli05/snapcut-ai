import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { registerSchema } from '@/schemas';
import { supabase } from '@/services/supabase/client';
import { env } from '@/app/config/env';
import { AuthShell } from '@/features/authentication/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  useDocumentTitle('Create Account', 'Create your free SnapCut AI account.');
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterForm) => {
    setServerError(null);
    if (!supabase) {
      setServerError('Registration service is currently unavailable. Please try again later.');
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.fullName },
        emailRedirectTo: `${env.appUrl}/verify-email`,
      },
    });

    if (error) {
      setServerError(error.message);
      return;
    }

    if (data.session) {
      navigate('/app', { replace: true });
    } else {
      navigate('/verify-email', { state: { email: values.email }, replace: true });
    }
  };

  const handleGoogle = async () => {
    if (!supabase) {
      setServerError('Google sign-up is currently unavailable. Please try again later.');
      return;
    }
    setOauthLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${env.appUrl}/app` },
    });
    if (error) {
      setServerError(error.message);
      setOauthLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start with 5 free AI background removals every day"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#28C7FF] hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {serverError && (
        <div role="alert" className="mb-4 rounded-[12px] border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Full Name"
          autoComplete="name"
          placeholder="Alex Rivera"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Min 8 chars, 1 uppercase, 1 number"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Create Free Account
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-800" />
        <span className="text-xs uppercase text-slate-500">or</span>
        <div className="h-px flex-1 bg-slate-800" />
      </div>

      <Button
        type="button"
        variant="secondary"
        className="w-full"
        isLoading={oauthLoading}
        onClick={handleGoogle}
      >
        Sign up with Google
      </Button>
    </AuthShell>
  );
}
