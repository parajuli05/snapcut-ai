import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { loginSchema } from '@/schemas';
import { supabase } from '@/services/supabase/client';
import { env } from '@/app/config/env';
import { AuthShell } from '@/features/authentication/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToastStore } from '@/stores/toastStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  useDocumentTitle('Sign In', 'Sign in to your SnapCut AI workspace.');
  const navigate = useNavigate();
  const location = useLocation();
  const addToast = useToastStore((s) => s.addToast);
  const [serverError, setServerError] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || '/app';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    if (!supabase) {
      setServerError('Authentication service is currently unavailable. Please try again later.');
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setServerError(error.message);
      return;
    }

    addToast({ title: 'Welcome back', variant: 'success' });
    navigate(from, { replace: true });
  };

  const handleGoogleLogin = async () => {
    if (!supabase) {
      setServerError('Google sign-in is currently unavailable. Please try again later.');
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
      title="Welcome back"
      subtitle="Sign in to remove backgrounds in one click"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-[#28C7FF] hover:underline">
            Create one free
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
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs text-[#28C7FF] hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Sign In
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
        onClick={handleGoogleLogin}
      >
        Continue with Google
      </Button>
    </AuthShell>
  );
}
