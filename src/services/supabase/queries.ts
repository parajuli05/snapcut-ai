import { getSupabaseClient, supabase } from './client';
import type {
  AdminOverviewMetrics,
  ApiKeyRecord,
  CreditLedgerEntry,
  DashboardSummary,
  Plan,
  ProcessingJob,
  Profile,
  SystemLogRecord,
  TransactionRecord,
  UploadRecord,
} from '@/types';

export async function fetchPublicPlans(): Promise<Plan[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('plans')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Plan[];
}

export async function fetchUserProfile(userId: string): Promise<Profile | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc('get_user_dashboard_summary');
  if (error) throw error;
  return data as DashboardSummary;
}

export async function fetchSevenDayHistory(params: {
  page: number;
  pageSize: number;
  status?: string;
  search?: string;
}): Promise<{ rows: (UploadRecord & { processing_jobs?: ProcessingJob[] })[]; count: number }> {
  const client = getSupabaseClient();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  let query = client
    .from('uploads')
    .select('*, processing_jobs(id, status, provider, error_message, reserved_entitlement_type)', {
      count: 'exact',
    })
    .gte('created_at', sevenDaysAgo)
    .order('created_at', { ascending: false });

  if (params.status && params.status !== 'all') {
    query = query.eq('processing_status', params.status);
  }
  if (params.search && params.search.trim().length > 0) {
    query = query.ilike('original_filename', `%${params.search.trim()}%`);
  }

  const from = (params.page - 1) * params.pageSize;
  const to = from + params.pageSize - 1;
  const { data, error, count } = await query.range(from, to);
  if (error) throw error;
  return {
    rows: (data ?? []) as (UploadRecord & { processing_jobs?: ProcessingJob[] })[],
    count: count ?? 0,
  };
}

export async function fetchCreditLedger(): Promise<CreditLedgerEntry[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('credit_ledger')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []) as CreditLedgerEntry[];
}

export async function fetchUserTransactions(): Promise<TransactionRecord[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('transactions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []) as TransactionRecord[];
}

export async function fetchUserApiKeys(): Promise<ApiKeyRecord[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('api_keys')
    .select('id, user_id, key_prefix, name, status, requests_count, successful_requests, failed_requests, last_used_at, created_at, revoked_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ApiKeyRecord[];
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('contact_messages').insert(payload);
  if (error) throw error;
}

// --- Admin Queries (RLS & SECURITY DEFINER enforced server-side) ---

export async function fetchAdminOverview(): Promise<AdminOverviewMetrics> {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc('admin_get_overview_metrics');
  if (error) throw error;
  return data as AdminOverviewMetrics;
}

export async function fetchAdminUsers(search = ''): Promise<Profile[]> {
  const client = getSupabaseClient();
  let query = client.from('profiles').select('*').order('created_at', { ascending: false }).limit(100);
  if (search.trim()) {
    query = query.or(`email.ilike.%${search.trim()}%,full_name.ilike.%${search.trim()}%`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function setAdminUserStatus(userId: string, status: 'active' | 'suspended'): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.rpc('admin_set_user_status', {
    p_target_user_id: userId,
    p_status: status,
  });
  if (error) throw error;
}

export async function fetchAdminPayments(): Promise<TransactionRecord[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('transactions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data ?? []) as TransactionRecord[];
}

export async function fetchAdminLogs(): Promise<SystemLogRecord[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('system_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data ?? []) as SystemLogRecord[];
}

export async function fetchAdminAnalyticsData(): Promise<{
  jobs: Pick<ProcessingJob, 'id' | 'status' | 'provider' | 'created_at' | 'completed_at'>[];
  transactions: Pick<TransactionRecord, 'id' | 'amount' | 'transaction_type' | 'status' | 'created_at'>[];
  profiles: Pick<Profile, 'id' | 'created_at' | 'status'>[];
}> {
  const client = getSupabaseClient();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const [jobsRes, txRes, profRes] = await Promise.all([
    client
      .from('processing_jobs')
      .select('id, status, provider, created_at, completed_at')
      .gte('created_at', thirtyDaysAgo),
    client
      .from('transactions')
      .select('id, amount, transaction_type, status, created_at')
      .gte('created_at', thirtyDaysAgo),
    client
      .from('profiles')
      .select('id, created_at, status')
      .gte('created_at', thirtyDaysAgo),
  ]);
  if (jobsRes.error) throw jobsRes.error;
  if (txRes.error) throw txRes.error;
  if (profRes.error) throw profRes.error;
  return {
    jobs: (jobsRes.data ?? []) as Pick<ProcessingJob, 'id' | 'status' | 'provider' | 'created_at' | 'completed_at'>[],
    transactions: (txRes.data ?? []) as Pick<TransactionRecord, 'id' | 'amount' | 'transaction_type' | 'status' | 'created_at'>[],
    profiles: (profRes.data ?? []) as Pick<Profile, 'id' | 'created_at' | 'status'>[],
  };
}
