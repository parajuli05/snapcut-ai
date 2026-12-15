import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { contactSchema } from '@/schemas';
import { submitContactMessage } from '@/services/supabase/queries';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToastStore } from '@/stores/toastStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function AboutPage() {
  useDocumentTitle('About SnapCut AI');
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold text-white">About SnapCut AI</h1>
      <p className="text-lg text-slate-300">
        SnapCut AI was designed around a single goal: making studio-grade transparent PNG cutouts
        effortless for sellers, designers, creators, and engineering teams.
      </p>
      <Card className="space-y-4 text-sm leading-relaxed text-slate-300">
        <p>
          Instead of shipping a bloated photo suite, we focus exclusively on one-click AI background
          removal backed by atomic quota enforcement, temporary 24-hour asset storage, and a clean
          developer API.
        </p>
        <p>
          Our platform combines real-time edge delivery, encrypted temporary media storage,
          precision AI cutout models, and server-verified Razorpay billing into a clean workspace for
          both individuals and developer teams.
        </p>
      </Card>
    </div>
  );
}

type ContactValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  useDocumentTitle('Contact & Support');
  const addToast = useToastStore((s) => s.addToast);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (values: ContactValues) => {
    try {
      await submitContactMessage(values);
      setSubmitted(true);
      reset();
      addToast({ title: 'Message sent', description: 'Our team will reply shortly.', variant: 'success' });
    } catch (err) {
      addToast({
        title: 'Submission failed',
        description: err instanceof Error ? err.message : 'Unable to send message',
        variant: 'error',
      });
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold text-white">Contact &amp; Support</h1>
      <p className="mt-2 text-slate-400">
        Questions about Pro plans, API volume, or billing? Send us a message.
      </p>

      <Card className="mt-8">
        {submitted ? (
          <div className="py-6 text-center">
            <h2 className="text-lg font-semibold text-white">Thanks for reaching out!</h2>
            <p className="mt-1 text-sm text-slate-400">
              Your inquiry has been recorded. We&apos;ll respond to your email soon.
            </p>
            <Button className="mt-5" variant="secondary" onClick={() => setSubmitted(false)}>
              Send Another Message
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input label="Name" error={errors.name?.message} {...register('name')} />
            <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
            <Input label="Subject" error={errors.subject?.message} {...register('subject')} />
            <div className="space-y-1.5">
              <label htmlFor="contact-msg" className="block text-sm font-medium text-slate-200">
                Message
              </label>
              <textarea
                id="contact-msg"
                rows={5}
                className="w-full rounded-[12px] border border-slate-700/80 bg-[#060B28]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#28C7FF] focus:outline-none"
                {...register('message')}
              />
              {errors.message && (
                <p role="alert" className="text-xs text-[#F87171]">
                  {errors.message.message}
                </p>
              )}
            </div>
            <Button type="submit" isLoading={isSubmitting}>
              Send Message
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}

export function PrivacyPage() {
  useDocumentTitle('Privacy Policy');
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-16 sm:px-6 text-sm leading-relaxed text-slate-300">
      <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
      <p>
        SnapCut AI treats uploaded creative assets with strict data minimization. Original uploads
        and processed transparent PNGs are stored temporarily in encrypted private storage and are
        deleted automatically within 24 hours.
      </p>
      <p>
        Lightweight job metadata (filename, dimensions, status, and credit ledger entries) is kept
        for up to 7 days for history and billing auditability. No image binaries are stored
        permanently or written to application logs.
      </p>
    </div>
  );
}

export function TermsPage() {
  useDocumentTitle('Terms of Service');
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-16 sm:px-6 text-sm leading-relaxed text-slate-300">
      <h1 className="text-3xl font-bold text-white">Terms of Service</h1>
      <p>
        By using SnapCut AI, you confirm you hold rights to the images you upload. Automated free
        quotas grant 5 images per UTC calendar day. Paid subscriptions and credit packs are billed
        through Razorpay and verified via server-side webhooks.
      </p>
      <p>
        Abusive automated scraping, credential sharing, or attempts to circumvent daily limits may
        result in account suspension.
      </p>
    </div>
  );
}
