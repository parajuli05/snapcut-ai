-- ============================================================================
-- SnapCut AI — Migration 0002: Row Level Security (RLS) Policies
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin(uid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = uid
      AND role = 'admin'
      AND status = 'active'
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.processing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Profiles: Users read/update own basic profile; Admins read/update all
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin(auth.uid()));

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = id OR public.is_admin(auth.uid()));

-- Plans: Publicly readable when active; Admins manage all
CREATE POLICY "plans_select_public" ON public.plans
  FOR SELECT USING (is_active = true OR public.is_admin(auth.uid()));

CREATE POLICY "plans_admin_write" ON public.plans
  FOR ALL USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Uploads: Users read own uploads; only n8n service role or DB functions mutate
CREATE POLICY "uploads_select_own_or_admin" ON public.uploads
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- Processing Jobs: Users read own jobs; Admins read all
CREATE POLICY "jobs_select_own_or_admin" ON public.processing_jobs
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- Credit Accounts: Users read own account; Admins read all; NEVER directly writable by users
CREATE POLICY "credit_accounts_select_own_or_admin" ON public.credit_accounts
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- Credit Ledger: Immutable; users read own ledger; Admins read all
CREATE POLICY "credit_ledger_select_own_or_admin" ON public.credit_ledger
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- Subscriptions: Users read own subscriptions; Admins read all
CREATE POLICY "subscriptions_select_own_or_admin" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- Transactions: Users read own transactions; Admins read all
CREATE POLICY "transactions_select_own_or_admin" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- API Keys: Users read/revoke own key metadata (note: key_hash should be omitted in views/queries); Admins read all
CREATE POLICY "api_keys_select_own_or_admin" ON public.api_keys
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "api_keys_update_own_revoke" ON public.api_keys
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND status = 'revoked');

-- System Logs: Admins only
CREATE POLICY "system_logs_admin_select" ON public.system_logs
  FOR SELECT USING (public.is_admin(auth.uid()));

-- Contact Messages: Public insert allowed (rate-limited via n8n/Supabase); Admins read/update
CREATE POLICY "contact_messages_insert_public" ON public.contact_messages
  FOR INSERT WITH CHECK (
    char_length(name) BETWEEN 2 AND 120
    AND char_length(email) BETWEEN 5 AND 180
    AND char_length(subject) BETWEEN 2 AND 200
    AND char_length(message) BETWEEN 10 AND 4000
  );

CREATE POLICY "contact_messages_admin_select" ON public.contact_messages
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "contact_messages_admin_update" ON public.contact_messages
  FOR UPDATE USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Webhook Events: Admins only (service role bypasses RLS)
CREATE POLICY "webhook_events_admin_select" ON public.webhook_events
  FOR SELECT USING (public.is_admin(auth.uid()));

-- System Settings: Admins only
CREATE POLICY "system_settings_admin_all" ON public.system_settings
  FOR ALL USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));
