import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { supabase } from '@/services/supabase/client';
import { AuthShell } from '@/features/authentication/AuthShell';
import { Button } from '@/components/ui/Button';
import { useToastStore } from '@/stores/toastStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function VerifyEmailPage() {
  useDocumentTitle('Verify Email');
  const location = useLocation();
  const email = (location.state as { email?: string } | null)?.email;
  const addToast = useToastStore((s) => s.addToast);
  const [resending, setResending] = useState(false);

  const handleResend = async () => {
    if (!supabase || !email) return;
    setResending(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    setResending(false);
    if (error) {
      addToast({ title: 'Could not resend', description: error.message, variant: 'error' });
    } else {
      addToast({ title: 'Verification email sent', variant: 'success' });
    }
  };

  return (
    <AuthShell title="Verify your email" subtitle="Confirm your inbox to activate your free daily quota">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-[#28C7FF]">
          <MailCheck className="h-6 w-6" />
        </div>
        <p className="text-sm text-slate-300">
          {email
            ? `We sent a verification link to ${email}. Click the link in your email to finish setting up your account.`
            : 'If you clicked a verification link, your email is verified and you can sign in below.'}
        </p>
        <div className="mt-6 flex w-full flex-col gap-3">
          {email && (
            <Button variant="secondary" onClick={handleResend} isLoading={resending}>
              Resend Verification Email
            </Button>
          )}
          <Link to="/login">
            <Button className="w-full">Continue to Sign In</Button>
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
