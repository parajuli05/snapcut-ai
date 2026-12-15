-- ============================================================================
-- SnapCut AI — Seed Data (Plans, Credit Packs, and Default System Settings)
-- ============================================================================

INSERT INTO public.plans (slug, name, description, plan_type, price, currency, billing_interval, credit_amount, features, is_active, sort_order)
VALUES
  (
    'free-starter',
    'Free',
    'Perfect for trying one-click AI background removal every day.',
    'free',
    0.00,
    'INR',
    NULL,
    0,
    '["5 images per UTC day", "Standard AI background removal", "Transparent PNG output", "7-day processing history"]'::jsonb,
    true,
    1
  ),
  (
    'pro-monthly',
    'Pro Monthly',
    'Unlimited standard background removals for e-commerce sellers, designers, and teams.',
    'subscription',
    799.00,
    'INR',
    'month',
    0,
    '["Unlimited standard background removals", "Priority processing queue", "Full 7-day history & download vault", "Does not consume purchased credits"]'::jsonb,
    true,
    2
  ),
  (
    'credits-25',
    'Starter Pack (25 Credits)',
    'Pay-as-you-go pack for occasional high-volume batches. Credits never expire.',
    'credit_pack',
    249.00,
    'INR',
    'one_time',
    25,
    '["25 background removal credits", "Never expires", "Used after daily free quota", "Full-resolution transparent PNG"]'::jsonb,
    true,
    3
  ),
  (
    'credits-100',
    'Growth Pack (100 Credits)',
    'Built for product catalogs, marketplaces, and marketing campaigns.',
    'credit_pack',
    799.00,
    'INR',
    'one_time',
    100,
    '["100 background removal credits", "Best per-image rate", "API & web workspace compatible", "Credits never expire"]'::jsonb,
    true,
    4
  ),
  (
    'credits-500',
    'Agency Pack (500 Credits)',
    'High-volume credit pack for studios, agencies, and B2B API pipelines.',
    'credit_pack',
    2999.00,
    'INR',
    'one_time',
    500,
    '["500 background removal credits", "Ideal for Developer API workflows", "Never expires", "Priority error monitoring"]'::jsonb,
    true,
    5
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  currency = EXCLUDED.currency,
  credit_amount = EXCLUDED.credit_amount,
  features = EXCLUDED.features,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;

INSERT INTO public.system_settings (key, value)
VALUES
  ('ai_provider', '{"primary": "removebg", "fallback": "clipdrop", "timeout_ms": 25000}'::jsonb),
  ('rate_limits', '{"free_concurrent": 2, "pro_concurrent": 5, "api_rpm": 60}'::jsonb),
  ('retention', '{"image_ttl_hours": 24, "metadata_days": 7}'::jsonb)
ON CONFLICT (key) DO NOTHING;
