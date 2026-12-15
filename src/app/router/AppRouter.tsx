import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { ProtectedRoute, AdminRoute } from '@/app/router/ProtectedRoute';
import { LoadingScreen } from '@/components/common/LoadingScreen';

// Public pages
const HomePage = lazy(() => import('@/pages/public/HomePage').then((m) => ({ default: m.HomePage })));
const FeaturesPage = lazy(() => import('@/pages/public/FeaturesPage').then((m) => ({ default: m.FeaturesPage })));
const PricingPage = lazy(() => import('@/pages/public/PricingPage').then((m) => ({ default: m.PricingPage })));
const DeveloperApiPage = lazy(() => import('@/pages/public/DeveloperApiPage').then((m) => ({ default: m.DeveloperApiPage })));
const ApiDocsPage = lazy(() => import('@/pages/public/ApiDocsPage').then((m) => ({ default: m.ApiDocsPage })));
const BlogPage = lazy(() => import('@/pages/public/BlogPages').then((m) => ({ default: m.BlogPage })));
const BlogArticlePage = lazy(() => import('@/pages/public/BlogPages').then((m) => ({ default: m.BlogArticlePage })));
const AboutPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.ContactPage })));
const PrivacyPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.TermsPage })));
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

// Auth pages
const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const VerifyEmailPage = lazy(() => import('@/pages/auth/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })));

// User dashboard pages
const DashboardOverviewPage = lazy(() => import('@/pages/user/DashboardOverviewPage').then((m) => ({ default: m.DashboardOverviewPage })));
const RemoveBackgroundPage = lazy(() => import('@/pages/user/RemoveBackgroundPage').then((m) => ({ default: m.RemoveBackgroundPage })));
const JobPreviewPage = lazy(() => import('@/pages/user/JobPreviewPage').then((m) => ({ default: m.JobPreviewPage })));
const HistoryPage = lazy(() => import('@/pages/user/HistoryPage').then((m) => ({ default: m.HistoryPage })));
const DownloadsPage = lazy(() => import('@/pages/user/DownloadsPage').then((m) => ({ default: m.DownloadsPage })));
const BillingPage = lazy(() => import('@/pages/user/BillingPage').then((m) => ({ default: m.BillingPage })));
const CreditsPage = lazy(() => import('@/pages/user/CreditsPage').then((m) => ({ default: m.CreditsPage })));
const ApiKeysPage = lazy(() => import('@/pages/user/ApiKeysPage').then((m) => ({ default: m.ApiKeysPage })));
const SettingsPage = lazy(() => import('@/pages/user/SettingsPage').then((m) => ({ default: m.SettingsPage })));

// Admin pages
const AdminOverviewPage = lazy(() => import('@/pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })));
const AdminAnalyticsPage = lazy(() => import('@/pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })));
const AdminPaymentsPage = lazy(() => import('@/pages/admin/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage })));
const AdminLogsPage = lazy(() => import('@/pages/admin/AdminLogsPage').then((m) => ({ default: m.AdminLogsPage })));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public Website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/api" element={<DeveloperApiPage />} />
            <Route path="/api/docs" element={<ApiDocsPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogArticlePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
          </Route>

          {/* Authentication */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />

          {/* User Application (Protected) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<DashboardLayout />}>
              <Route index element={<DashboardOverviewPage />} />
              <Route path="remove-background" element={<RemoveBackgroundPage />} />
              <Route path="jobs/:id" element={<JobPreviewPage />} />
              <Route path="history" element={<HistoryPage />} />
              <Route path="downloads" element={<DownloadsPage />} />
              <Route path="billing" element={<BillingPage />} />
              <Route path="credits" element={<CreditsPage />} />
              <Route path="api-keys" element={<ApiKeysPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Admin Panel (Role Protected) */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="payments" element={<AdminPaymentsPage />} />
              <Route path="logs" element={<AdminLogsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Route>

          {/* Branded 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
