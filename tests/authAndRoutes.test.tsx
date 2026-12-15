import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { loginSchema, registerSchema, forgotPasswordSchema } from '@/schemas';
import { ProtectedRoute, AdminRoute } from '@/app/router/ProtectedRoute';
import { useAuthStore } from '@/stores/authStore';
import { HomePage } from '@/pages/public/HomePage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';

function renderWithProviders(ui: React.ReactNode, initialEntries = ['/']) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Authentication schemas & role-based protected routing', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      session: null,
      profile: null,
      isLoading: false,
    });
  });

  it('validates registration, login, and password recovery schemas', () => {
    expect(loginSchema.safeParse({ email: 'bad', password: '123' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'user@snapcut.ai', password: 'Password1' }).success).toBe(
      true,
    );

    expect(
      registerSchema.safeParse({
        fullName: 'Alex Rivera',
        email: 'alex@snapcut.ai',
        password: 'Password1',
        confirmPassword: 'Password2',
      }).success,
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        fullName: 'Alex Rivera',
        email: 'alex@snapcut.ai',
        password: 'Password1',
        confirmPassword: 'Password1',
      }).success,
    ).toBe(true);

    expect(forgotPasswordSchema.safeParse({ email: 'alex@snapcut.ai' }).success).toBe(true);
  });

  it('redirects unauthenticated visitors away from /app to /login', () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<div>User Dashboard</div>} />
        </Route>
      </Routes>,
      ['/app'],
    );
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('blocks non-admin users from /admin routes', () => {
    useAuthStore.setState({
      user: { id: 'u1', email: 'user@example.com' } as never,
      profile: {
        id: 'u1',
        full_name: 'Regular User',
        email: 'user@example.com',
        avatar_url: null,
        role: 'user',
        status: 'active',
        created_at: '',
        updated_at: '',
      },
      isLoading: false,
    });

    renderWithProviders(
      <Routes>
        <Route path="/app" element={<div>User Workspace</div>} />
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<div>Admin Console</div>} />
        </Route>
      </Routes>,
      ['/admin'],
    );
    expect(screen.getByText('User Workspace')).toBeInTheDocument();
    expect(screen.queryByText('Admin Console')).not.toBeInTheDocument();
  });

  it('renders landing hero headline and 404 branded page', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByRole('heading', { name: /Remove Image Backgrounds in/i })).toBeInTheDocument();

    renderWithProviders(<NotFoundPage />);
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });
});
