import axios from 'axios';
import { env, isN8nConfigured } from '@/app/config/env';
import { getSupabaseClient } from '@/services/supabase/client';

export const n8nHttp = axios.create({
  timeout: 35000,
  headers: {
    'Content-Type': 'application/json',
  },
});

n8nHttp.interceptors.request.use(async (config) => {
  if (!isN8nConfigured) {
    throw new Error(
      'n8n automation backend is not configured. Set VITE_N8N_BASE_URL in your environment.',
    );
  }
  config.baseURL = env.n8nBaseUrl;

  const client = getSupabaseClient();
  const { data } = await client.auth.getSession();
  const accessToken = data.session?.access_token;
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

n8nHttp.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error?.message ||
      error?.message ||
      'Automation request failed';
    return Promise.reject(new Error(serverMessage));
  },
);
