import { n8nHttp } from '@/services/n8n/client';
import { isRazorpayConfigured } from '@/app/config/env';

export interface RazorpayOrderResponse {
  ok: boolean;
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
  plan_name: string;
  plan_description: string;
  prefill?: {
    email?: string;
    name?: string;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: unknown) => void) => void;
    };
  }
}

export async function createRazorpayOrder(planSlug: string): Promise<RazorpayOrderResponse> {
  const { data } = await n8nHttp.post<RazorpayOrderResponse>('/razorpay-create-order', {
    plan_slug: planSlug,
  });
  return data;
}

export async function cancelActiveSubscription(): Promise<{ ok: boolean; message: string }> {
  const { data } = await n8nHttp.post<{ ok: boolean; message: string }>('/razorpay-create-order', {
    action: 'cancel_subscription',
  });
  return data;
}

export async function openRazorpayCheckout(
  planSlug: string,
  callbacks: {
    onDismiss?: () => void;
    onSuccessPendingWebhook: () => void;
    onError: (msg: string) => void;
  },
): Promise<void> {
  if (!isRazorpayConfigured) {
    callbacks.onError('Razorpay is not configured (missing VITE_RAZORPAY_KEY_ID).');
    return;
  }
  if (!window.Razorpay) {
    callbacks.onError('Razorpay Checkout SDK failed to load. Check your network connection.');
    return;
  }

  const order = await createRazorpayOrder(planSlug);

  const rzp = new window.Razorpay({
    key: order.key_id,
    amount: order.amount,
    currency: order.currency,
    name: 'SnapCut AI',
    description: order.plan_name,
    order_id: order.order_id,
    prefill: order.prefill,
    theme: {
      color: '#0EA5FF',
    },
    handler: () => {
      // Security: Never grant credits from browser callback.
      // Only refresh state while awaiting authoritative Razorpay server webhook verification.
      callbacks.onSuccessPendingWebhook();
    },
    modal: {
      ondismiss: () => {
        callbacks.onDismiss?.();
      },
    },
  });

  rzp.on('payment.failed', () => {
    callbacks.onError('Payment failed or was declined by your bank. No credits were charged.');
  });

  rzp.open();
}
