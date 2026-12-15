export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'SnapCut AI',
  appUrl: import.meta.env.VITE_APP_URL || (typeof window !== 'undefined' ? window.location.origin : 'https://snapcut.ai'),
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  n8nBaseUrl: (import.meta.env.VITE_N8N_BASE_URL || '').replace(/\/+$/, ''),
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID || '',
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
export const isN8nConfigured = Boolean(env.n8nBaseUrl);
export const isRazorpayConfigured = Boolean(env.razorpayKeyId);
