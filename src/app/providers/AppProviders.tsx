import { useEffect, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { supabase } from '@/services/supabase/client';
import { fetchUserProfile } from '@/services/supabase/queries';
import { useAuthStore } from '@/stores/authStore';
import { Toaster } from '@/components/ui/Toaster';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AuthListener() {
  const { setAuth, clearAuth, setLoading } = useAuthStore();

  useEffect(() => {
    const sb = supabase;
    if (!sb) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const syncSession = async () => {
      try {
        const { data } = await sb.auth.getSession();
        if (!mounted) return;
        if (data.session?.user) {
          const profile = await fetchUserProfile(data.session.user.id).catch(() => null);
          if (mounted) setAuth(data.session, profile);
        } else {
          clearAuth();
        }
      } catch {
        if (mounted) clearAuth();
      }
    };

    syncSession();

    const { data: listener } = sb.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const profile = await fetchUserProfile(session.user.id).catch(() => null);
        if (mounted) setAuth(session, profile);
      } else {
        clearAuth();
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [setAuth, clearAuth, setLoading]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthListener />
      {children}
      <Toaster />
    </QueryClientProvider>
  );
}
