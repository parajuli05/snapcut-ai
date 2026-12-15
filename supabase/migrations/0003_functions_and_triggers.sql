-- ============================================================================
-- SnapCut AI — Migration 0003: Triggers & Transactional Database Functions
-- ============================================================================

-- 1. Automatic timestamp updater
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_plans_updated_at BEFORE UPDATE ON public.plans
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_transactions_updated_at BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Prevent users from escalating their own role or un-suspending themselves
CREATE OR REPLACE FUNCTION public.protect_profile_sensitive_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow postgres/service_role or active admins to modify role/status
  IF current_user IN ('postgres', 'service_role', 'supabase_admin') OR public.is_admin(auth.uid()) THEN
    RETURN NEW;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Unauthorized: role cannot be modified by user';
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'Unauthorized: account status cannot be modified by user';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_profile_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_sensitive_columns();

-- 3. Auto-provision profile + credit account on auth.users signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_url, role, status)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.email, ''),
    NEW.raw_user_meta_data->>'avatar_url',
    'user',
    'active'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.credit_accounts (user_id, purchased_credits, daily_usage_date, daily_free_used)
  VALUES (NEW.id, 0, (now() AT TIME ZONE 'UTC')::date, 0)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Atomic Entitlement Reservation (Called by n8n with service_role)
CREATE OR REPLACE FUNCTION public.reserve_processing_entitlement(
  p_user_id UUID,
  p_idempotency_key TEXT,
  p_filename TEXT,
  p_format TEXT,
  p_width INTEGER,
  p_height INTEGER,
  p_file_size INTEGER,
  p_provider TEXT DEFAULT 'removebg',
  p_api_key_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_credit public.credit_accounts%ROWTYPE;
  v_existing_job public.processing_jobs%ROWTYPE;
  v_has_pro BOOLEAN := false;
  v_today DATE := (now() AT TIME ZONE 'UTC')::date;
  v_entitlement_type TEXT;
  v_upload_id UUID;
  v_job_id UUID;
BEGIN
  -- Idempotency check
  SELECT * INTO v_existing_job
  FROM public.processing_jobs
  WHERE user_id = p_user_id AND idempotency_key = p_idempotency_key;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'ok', true,
      'idempotent_replay', true,
      'job_id', v_existing_job.id,
      'upload_id', v_existing_job.upload_id,
      'status', v_existing_job.status,
      'entitlement_type', v_existing_job.reserved_entitlement_type
    );
  END IF;

  -- Check profile status
  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error_code', 'PROFILE_NOT_FOUND', 'message', 'User profile not found');
  END IF;
  IF v_profile.status <> 'active' THEN
    RETURN jsonb_build_object('ok', false, 'error_code', 'ACCOUNT_SUSPENDED', 'message', 'Your account is currently suspended');
  END IF;

  -- Lock user's credit account row to serialize concurrent reservations
  SELECT * INTO v_credit
  FROM public.credit_accounts
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO public.credit_accounts (user_id, purchased_credits, daily_usage_date, daily_free_used)
    VALUES (p_user_id, 0, v_today, 0)
    RETURNING * INTO v_credit;
  END IF;

  -- Reset daily quota if UTC calendar day rolled over
  IF v_credit.daily_usage_date < v_today THEN
    UPDATE public.credit_accounts
    SET daily_usage_date = v_today, daily_free_used = 0, updated_at = now()
    WHERE id = v_credit.id
    RETURNING * INTO v_credit;
  END IF;

  -- Check active Pro subscription
  SELECT EXISTS (
    SELECT 1 FROM public.subscriptions s
    JOIN public.plans p ON p.id = s.plan_id
    WHERE s.user_id = p_user_id
      AND s.status = 'active'
      AND p.plan_type = 'subscription'
      AND (s.current_period_end IS NULL OR s.current_period_end > now())
  ) INTO v_has_pro;

  IF v_has_pro THEN
    v_entitlement_type := 'pro_subscription';
  ELSIF v_credit.daily_free_used < 5 THEN
    v_entitlement_type := 'free_daily';
    UPDATE public.credit_accounts
    SET daily_free_used = daily_free_used + 1, updated_at = now()
    WHERE id = v_credit.id;
  ELSIF v_credit.purchased_credits > 0 THEN
    v_entitlement_type := 'purchased_credit';
    UPDATE public.credit_accounts
    SET purchased_credits = purchased_credits - 1, updated_at = now()
    WHERE id = v_credit.id;
  ELSE
    RETURN jsonb_build_object(
      'ok', false,
      'error_code', 'INSUFFICIENT_CREDITS',
      'message', 'Daily free quota (5/day) reached and no purchased credits remaining. Upgrade to Pro or buy a credit pack.'
    );
  END IF;

  INSERT INTO public.uploads (
    user_id, original_filename, original_format, output_format,
    image_width, image_height, file_size_bytes, processing_status,
    credits_consumed, expires_at
  )
  VALUES (
    p_user_id, p_filename, lower(p_format), 'png',
    p_width, p_height, p_file_size, 'preparing_upload',
    CASE WHEN v_entitlement_type = 'purchased_credit' THEN 1 ELSE 0 END,
    now() + interval '24 hours'
  )
  RETURNING id INTO v_upload_id;

  INSERT INTO public.processing_jobs (
    user_id, upload_id, idempotency_key, provider, status,
    reserved_entitlement_type, entitlement_finalized, api_key_id
  )
  VALUES (
    p_user_id, v_upload_id, p_idempotency_key, p_provider, 'preparing_upload',
    v_entitlement_type, false, p_api_key_id
  )
  RETURNING id INTO v_job_id;

  -- Record immutable credit ledger entry
  INSERT INTO public.credit_ledger (user_id, transaction_type, amount, reference_id, description)
  VALUES (
    p_user_id,
    CASE v_entitlement_type
      WHEN 'pro_subscription' THEN 'pro_subscription_use'
      WHEN 'free_daily' THEN 'daily_free_reserve'
      ELSE 'credit_reserve'
    END,
    CASE WHEN v_entitlement_type = 'purchased_credit' THEN -1 ELSE 0 END,
    v_job_id::text,
    'Reserved entitlement for ' || p_filename
  );

  RETURN jsonb_build_object(
    'ok', true,
    'idempotent_replay', false,
    'job_id', v_job_id,
    'upload_id', v_upload_id,
    'status', 'preparing_upload',
    'entitlement_type', v_entitlement_type
  );
END;
$$;

-- 5. Atomic Job Finalization & Automatic Failure Refund (Called by n8n with service_role)
CREATE OR REPLACE FUNCTION public.finalize_processing_job(
  p_job_id UUID,
  p_success BOOLEAN,
  p_original_public_id TEXT DEFAULT NULL,
  p_processed_public_id TEXT DEFAULT NULL,
  p_processing_time_ms INTEGER DEFAULT NULL,
  p_error_code TEXT DEFAULT NULL,
  p_error_message TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_job public.processing_jobs%ROWTYPE;
  v_today DATE := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  SELECT * INTO v_job
  FROM public.processing_jobs
  WHERE id = p_job_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error_code', 'JOB_NOT_FOUND');
  END IF;

  IF v_job.entitlement_finalized THEN
    RETURN jsonb_build_object('ok', true, 'already_finalized', true, 'status', v_job.status);
  END IF;

  IF p_success THEN
    UPDATE public.processing_jobs
    SET status = 'completed',
        entitlement_finalized = true,
        completed_at = now()
    WHERE id = p_job_id;

    UPDATE public.uploads
    SET processing_status = 'completed',
        original_cloudinary_public_id = COALESCE(p_original_public_id, original_cloudinary_public_id),
        processed_cloudinary_public_id = p_processed_public_id,
        processing_time_ms = p_processing_time_ms,
        expires_at = now() + interval '24 hours'
    WHERE id = v_job.upload_id;

    RETURN jsonb_build_object('ok', true, 'status', 'completed');
  ELSE
    UPDATE public.processing_jobs
    SET status = 'failed',
        error_code = p_error_code,
        error_message = p_error_message,
        entitlement_finalized = true,
        completed_at = now()
    WHERE id = p_job_id;

    UPDATE public.uploads
    SET processing_status = 'failed',
        credits_consumed = 0
    WHERE id = v_job.upload_id;

    -- Refund reserved entitlement atomically
    IF v_job.reserved_entitlement_type = 'free_daily' THEN
      UPDATE public.credit_accounts
      SET daily_free_used = CASE WHEN daily_usage_date = v_today THEN GREATEST(daily_free_used - 1, 0) ELSE daily_free_used END,
          updated_at = now()
      WHERE user_id = v_job.user_id;

      INSERT INTO public.credit_ledger (user_id, transaction_type, amount, reference_id, description)
      VALUES (v_job.user_id, 'daily_free_refund', 0, p_job_id::text, 'Automatic daily quota refund for failed job');
    ELSIF v_job.reserved_entitlement_type = 'purchased_credit' THEN
      UPDATE public.credit_accounts
      SET purchased_credits = purchased_credits + 1,
          updated_at = now()
      WHERE user_id = v_job.user_id;

      INSERT INTO public.credit_ledger (user_id, transaction_type, amount, reference_id, description)
      VALUES (v_job.user_id, 'credit_refund', 1, p_job_id::text, 'Automatic credit refund for failed job');
    END IF;

    RETURN jsonb_build_object('ok', true, 'status', 'failed', 'refunded', true);
  END IF;
END;
$$;

-- 6. Idempotent Razorpay Webhook Processor (Called by n8n with service_role)
CREATE OR REPLACE FUNCTION public.process_razorpay_webhook_payment(
  p_event_id TEXT,
  p_event_type TEXT,
  p_order_id TEXT,
  p_payment_id TEXT,
  p_amount NUMERIC,
  p_currency TEXT,
  p_razorpay_subscription_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inserted_event_id UUID;
  v_tx public.transactions%ROWTYPE;
  v_plan public.plans%ROWTYPE;
BEGIN
  INSERT INTO public.webhook_events (provider, event_id, event_type, processing_status)
  VALUES ('razorpay', p_event_id, p_event_type, 'received')
  ON CONFLICT (event_id) DO NOTHING
  RETURNING id INTO v_inserted_event_id;

  IF v_inserted_event_id IS NULL THEN
    RETURN jsonb_build_object('ok', true, 'duplicate', true, 'message', 'Webhook event already processed');
  END IF;

  SELECT * INTO v_tx
  FROM public.transactions
  WHERE razorpay_order_id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    UPDATE public.webhook_events
    SET processing_status = 'ignored', processed_at = now()
    WHERE id = v_inserted_event_id;
    RETURN jsonb_build_object('ok', false, 'error_code', 'ORDER_NOT_FOUND');
  END IF;

  -- Verify authoritative amount and currency
  IF v_tx.amount <> p_amount OR upper(v_tx.currency) <> upper(p_currency) THEN
    UPDATE public.webhook_events
    SET processing_status = 'failed', processed_at = now()
    WHERE id = v_inserted_event_id;
    RETURN jsonb_build_object('ok', false, 'error_code', 'AMOUNT_CURRENCY_MISMATCH');
  END IF;

  IF v_tx.status = 'captured' THEN
    UPDATE public.webhook_events
    SET processing_status = 'processed', processed_at = now()
    WHERE id = v_inserted_event_id;
    RETURN jsonb_build_object('ok', true, 'duplicate', true, 'message', 'Transaction already captured');
  END IF;

  UPDATE public.transactions
  SET status = 'captured',
      razorpay_payment_id = p_payment_id,
      webhook_event_id = p_event_id,
      updated_at = now()
  WHERE id = v_tx.id;

  SELECT * INTO v_plan FROM public.plans WHERE id = v_tx.plan_id;

  IF v_tx.transaction_type = 'credit_pack' AND v_plan.credit_amount > 0 THEN
    UPDATE public.credit_accounts
    SET purchased_credits = purchased_credits + v_plan.credit_amount,
        updated_at = now()
    WHERE user_id = v_tx.user_id;

    INSERT INTO public.credit_ledger (user_id, transaction_type, amount, reference_id, description)
    VALUES (
      v_tx.user_id,
      'credit_purchase',
      v_plan.credit_amount,
      v_tx.id::text,
      'Purchased ' || v_plan.name || ' (' || v_plan.credit_amount || ' credits)'
    );
  ELSIF v_tx.transaction_type = 'subscription' THEN
    UPDATE public.subscriptions
    SET status = 'expired', updated_at = now()
    WHERE user_id = v_tx.user_id AND status = 'active';

    INSERT INTO public.subscriptions (
      user_id, plan_id, razorpay_subscription_id, status,
      current_period_start, current_period_end, cancel_at_period_end
    )
    VALUES (
      v_tx.user_id,
      v_tx.plan_id,
      p_razorpay_subscription_id,
      'active',
      now(),
      now() + interval '30 days',
      false
    );
  END IF;

  UPDATE public.webhook_events
  SET processing_status = 'processed', processed_at = now()
  WHERE id = v_inserted_event_id;

  RETURN jsonb_build_object('ok', true, 'duplicate', false, 'transaction_id', v_tx.id);
END;
$$;

-- 7. User Dashboard Summary RPC (Safe read-only for authenticated user)
CREATE OR REPLACE FUNCTION public.get_user_dashboard_summary()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_today DATE := (now() AT TIME ZONE 'UTC')::date;
  v_credit public.credit_accounts%ROWTYPE;
  v_daily_used INTEGER := 0;
  v_sub JSONB := NULL;
  v_total_processed BIGINT := 0;
  v_today_processed BIGINT := 0;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error_code', 'UNAUTHORIZED');
  END IF;

  SELECT * INTO v_credit FROM public.credit_accounts WHERE user_id = v_uid;
  IF FOUND AND v_credit.daily_usage_date = v_today THEN
    v_daily_used := v_credit.daily_free_used;
  END IF;

  SELECT jsonb_build_object(
    'id', s.id,
    'plan_id', s.plan_id,
    'plan_name', p.name,
    'status', s.status,
    'current_period_start', s.current_period_start,
    'current_period_end', s.current_period_end,
    'cancel_at_period_end', s.cancel_at_period_end
  ) INTO v_sub
  FROM public.subscriptions s
  JOIN public.plans p ON p.id = s.plan_id
  WHERE s.user_id = v_uid
    AND s.status = 'active'
    AND (s.current_period_end IS NULL OR s.current_period_end > now())
  ORDER BY s.created_at DESC
  LIMIT 1;

  SELECT count(*) INTO v_total_processed
  FROM public.uploads
  WHERE user_id = v_uid AND processing_status = 'completed';

  SELECT count(*) INTO v_today_processed
  FROM public.uploads
  WHERE user_id = v_uid
    AND processing_status = 'completed'
    AND (created_at AT TIME ZONE 'UTC')::date = v_today;

  RETURN jsonb_build_object(
    'ok', true,
    'daily_free_limit', 5,
    'daily_free_used', v_daily_used,
    'daily_free_remaining', GREATEST(5 - v_daily_used, 0),
    'purchased_credits', COALESCE(v_credit.purchased_credits, 0),
    'total_processed', v_total_processed,
    'today_processed', v_today_processed,
    'subscription', v_sub
  );
END;
$$;

-- 8. Expire subscriptions automatically (called by scheduled n8n cleanup)
CREATE OR REPLACE FUNCTION public.expire_elapsed_subscriptions()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE public.subscriptions
  SET status = 'expired', updated_at = now()
  WHERE status = 'active'
    AND current_period_end IS NOT NULL
    AND current_period_end <= now();
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- 9. Admin Overview Metrics RPC (Strict admin role enforcement)
CREATE OR REPLACE FUNCTION public.admin_get_overview_metrics()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_today DATE := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  IF NOT public.is_admin(v_uid) THEN
    RAISE EXCEPTION 'Forbidden: admin access required';
  END IF;

  RETURN jsonb_build_object(
    'total_users', (SELECT count(*) FROM public.profiles),
    'active_users', (SELECT count(*) FROM public.profiles WHERE status = 'active'),
    'new_registrations_7d', (SELECT count(*) FROM public.profiles WHERE created_at >= now() - interval '7 days'),
    'total_images_processed', (SELECT count(*) FROM public.processing_jobs),
    'successful_jobs', (SELECT count(*) FROM public.processing_jobs WHERE status = 'completed'),
    'failed_jobs', (SELECT count(*) FROM public.processing_jobs WHERE status = 'failed'),
    'active_pro_subscriptions', (SELECT count(*) FROM public.subscriptions WHERE status = 'active' AND (current_period_end IS NULL OR current_period_end > now())),
    'total_revenue', COALESCE((SELECT sum(amount) FROM public.transactions WHERE status = 'captured'), 0),
    'credit_sales', COALESCE((SELECT sum(amount) FROM public.transactions WHERE status = 'captured' AND transaction_type = 'credit_pack'), 0),
    'today_jobs', (SELECT count(*) FROM public.processing_jobs WHERE (created_at AT TIME ZONE 'UTC')::date = v_today)
  );
END;
$$;

-- 10. Admin User Status Management RPC
CREATE OR REPLACE FUNCTION public.admin_set_user_status(p_target_user_id UUID, p_status TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Forbidden: admin access required';
  END IF;

  IF p_status NOT IN ('active', 'suspended') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;

  IF p_target_user_id = auth.uid() AND p_status = 'suspended' THEN
    RAISE EXCEPTION 'Cannot suspend your own admin account';
  END IF;

  UPDATE public.profiles
  SET status = p_status, updated_at = now()
  WHERE id = p_target_user_id;

  RETURN jsonb_build_object('ok', true, 'user_id', p_target_user_id, 'status', p_status);
END;
$$;

-- Revoke public execution of sensitive service-only functions
REVOKE ALL ON FUNCTION public.reserve_processing_entitlement(UUID, TEXT, TEXT, TEXT, INTEGER, INTEGER, INTEGER, TEXT, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.finalize_processing_job(UUID, BOOLEAN, TEXT, TEXT, INTEGER, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.process_razorpay_webhook_payment(TEXT, TEXT, TEXT, TEXT, NUMERIC, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.expire_elapsed_subscriptions() FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_user_dashboard_summary() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_overview_metrics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_user_status(UUID, TEXT) TO authenticated;
