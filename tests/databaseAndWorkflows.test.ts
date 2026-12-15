import { describe, it, expect } from 'vitest';

const migrationFiles = import.meta.glob('../supabase/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const workflowFiles = import.meta.glob('../n8n/workflows/*.json', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

describe('Database migrations & n8n workflow integrity', () => {
  it('defines all 12+ required Supabase tables and enables RLS on every table', () => {
    const schemaSql = migrationFiles['../supabase/migrations/0001_initial_schema.sql'] || '';
    const rlsSql = migrationFiles['../supabase/migrations/0002_rls_policies.sql'] || '';
    const fnSql = migrationFiles['../supabase/migrations/0003_functions_and_triggers.sql'] || '';

    const requiredTables = [
      'profiles',
      'uploads',
      'processing_jobs',
      'credit_accounts',
      'credit_ledger',
      'plans',
      'subscriptions',
      'transactions',
      'api_keys',
      'system_logs',
      'contact_messages',
      'webhook_events',
    ];

    for (const table of requiredTables) {
      expect(schemaSql).toContain(`CREATE TABLE IF NOT EXISTS public.${table}`);
      expect(rlsSql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`);
    }

    expect(fnSql).toContain('reserve_processing_entitlement');
    expect(fnSql).toContain('finalize_processing_job');
    expect(fnSql).toContain('process_razorpay_webhook_payment');
    expect(fnSql).toContain('protect_profile_sensitive_columns');
    expect(fnSql).toContain('FOR UPDATE');
  });

  it('provides 9 valid importable n8n workflow JSON files with zero hardcoded secrets', () => {
    const entries = Object.entries(workflowFiles);
    expect(entries).toHaveLength(9);

    for (const [, raw] of entries) {
      const parsed = JSON.parse(raw) as { name: string; nodes: unknown[]; connections: object };
      expect(parsed.name).toContain('SnapCut AI');
      expect(Array.isArray(parsed.nodes)).toBe(true);
      expect(parsed.nodes.length).toBeGreaterThanOrEqual(2);
      expect(typeof parsed.connections).toBe('object');

      expect(raw).not.toMatch(/rzp_live_[A-Za-z0-9]{10,}/);
      expect(raw).not.toMatch(/eyJ[A-Za-z0-9_-]{30,}\./);
    }
  });
});
