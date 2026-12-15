export type UserRole = 'user' | 'admin';
export type AccountStatus = 'active' | 'suspended';

export type ProcessingStatus =
  | 'preparing_upload'
  | 'uploading'
  | 'detecting_subject'
  | 'removing_background'
  | 'finalizing'
  | 'completed'
  | 'failed'
  | 'expired';

export type AIProvider = 'removebg' | 'clipdrop' | 'photoroom';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: UserRole;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: string;
  slug: string;
  name: string;
  description: string;
  plan_type: 'free' | 'subscription' | 'credit_pack';
  price: number;
  currency: string;
  billing_interval: 'month' | 'one_time' | null;
  credit_amount: number;
  features: string[];
  is_active: boolean;
  sort_order: number;
}

export interface SubscriptionSummary {
  id: string;
  plan_id: string;
  plan_name: string;
  status: 'created' | 'authenticated' | 'active' | 'pending' | 'halted' | 'cancelled' | 'completed' | 'expired';
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

export interface DashboardSummary {
  daily_free_limit: number;
  daily_free_used: number;
  daily_free_remaining: number;
  purchased_credits: number;
  total_processed: number;
  today_processed: number;
  subscription: SubscriptionSummary | null;
}

export interface UploadRecord {
  id: string;
  user_id: string;
  original_filename: string;
  original_format: 'jpg' | 'jpeg' | 'png' | 'webp';
  output_format: 'png';
  image_width: number;
  image_height: number;
  file_size_bytes: number;
  original_cloudinary_public_id: string | null;
  processed_cloudinary_public_id: string | null;
  processing_status: ProcessingStatus;
  processing_time_ms: number | null;
  credits_consumed: number;
  is_expired: boolean;
  created_at: string;
  expires_at: string;
}

export interface ProcessingJob {
  id: string;
  user_id: string;
  upload_id: string;
  idempotency_key: string;
  provider: AIProvider;
  status: ProcessingStatus;
  error_code: string | null;
  error_message: string | null;
  reserved_entitlement_type: 'free_daily' | 'pro_subscription' | 'purchased_credit';
  entitlement_finalized: boolean;
  started_at: string;
  completed_at: string | null;
  created_at: string;
  uploads?: UploadRecord;
}

export interface JobStatusResponse {
  ok: boolean;
  job_id: string;
  status: ProcessingStatus;
  error_code?: string | null;
  error_message?: string | null;
  is_expired: boolean;
  original_url?: string | null;
  processed_url?: string | null;
  download_url?: string | null;
  upload?: UploadRecord;
}

export interface CreditLedgerEntry {
  id: string;
  user_id: string;
  transaction_type:
    | 'daily_free_reserve'
    | 'daily_free_refund'
    | 'credit_reserve'
    | 'credit_refund'
    | 'credit_purchase'
    | 'pro_subscription_use'
    | 'admin_adjustment';
  amount: number;
  reference_id: string | null;
  description: string;
  created_at: string;
}

export interface TransactionRecord {
  id: string;
  user_id: string;
  plan_id: string | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  amount: number;
  currency: string;
  transaction_type: 'subscription' | 'credit_pack' | 'refund';
  status: 'created' | 'authorized' | 'captured' | 'failed' | 'refunded';
  receipt: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ApiKeyRecord {
  id: string;
  user_id: string;
  key_prefix: string;
  name: string;
  status: 'active' | 'revoked';
  requests_count: number;
  successful_requests: number;
  failed_requests: number;
  last_used_at: string | null;
  created_at: string;
  revoked_at: string | null;
}

export interface SystemLogRecord {
  id: string;
  workflow_name: string;
  execution_id: string | null;
  job_id: string | null;
  user_id: string | null;
  severity: 'info' | 'warn' | 'error' | 'critical';
  error_code: string | null;
  message: string;
  retry_status: string;
  created_at: string;
}

export interface AdminOverviewMetrics {
  total_users: number;
  active_users: number;
  new_registrations_7d: number;
  total_images_processed: number;
  successful_jobs: number;
  failed_jobs: number;
  active_pro_subscriptions: number;
  total_revenue: number;
  credit_sales: number;
  today_jobs: number;
}

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  readTime: string;
  content: string[];
}
