import { Component, useEffect } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext.tsx';
import { PublicLayout } from './components/PublicLayout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { BoardOfTrusteesPage } from './pages/BoardOfTrusteesPage.tsx';
import { TrusteeProfilePage } from './pages/TrusteeProfilePage.tsx';
import { DonatePage } from './pages/DonatePage.tsx';
import { FaqsPage } from './pages/FaqsPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { OfficesPage } from './pages/OfficesPage.tsx';
import { BlogsPage } from './pages/BlogsPage.tsx';
import { BlogDetailPage } from './pages/BlogDetailPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages.tsx';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled gracefully by recovery UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] px-4 py-12 text-center text-[#07346B]">
          <div className="max-w-md rounded-2xl border border-[#0756A5]/15 bg-white p-8 shadow-lg">
            <h1 className="font-display text-2xl font-bold">Page Reload Required</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#687586]">
              The page encountered an unexpected display interruption (often after a live update). Click below to reload the latest version cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0756A5] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#07346B]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SiteProvider>
        <BrowserRouter>
          <ScrollToTop />
        <Routes>
          {/* Public Routes */}
          <Route
            path="/"
            element={
              <PublicLayout>
                <HomePage />
              </PublicLayout>
            }
          />
          <Route
            path="/about"
            element={
              <PublicLayout>
                <AboutPage />
              </PublicLayout>
            }
          />
          <Route
            path="/board-of-trustees"
            element={
              <PublicLayout>
                <BoardOfTrusteesPage />
              </PublicLayout>
            }
          />
          <Route
            path="/board-of-trustees/:slug"
            element={
              <PublicLayout>
                <TrusteeProfilePage />
              </PublicLayout>
            }
          />
          <Route
            path="/donate"
            element={
              <PublicLayout>
                <DonatePage />
              </PublicLayout>
            }
          />
          <Route
            path="/faqs"
            element={
              <PublicLayout>
                <FaqsPage />
              </PublicLayout>
            }
          />
          <Route
            path="/services"
            element={
              <PublicLayout>
                <ServicesPage />
              </PublicLayout>
            }
          />
          <Route
            path="/offices"
            element={
              <PublicLayout>
                <OfficesPage />
              </PublicLayout>
            }
          />
          <Route
            path="/blogs"
            element={
              <PublicLayout>
                <BlogsPage />
              </PublicLayout>
            }
          />
          <Route
            path="/blogs/:slug"
            element={
              <PublicLayout>
                <BlogDetailPage />
              </PublicLayout>
            }
          />
          <Route
            path="/contact"
            element={
              <PublicLayout>
                <ContactPage />
              </PublicLayout>
            }
          />
          <Route
            path="/register"
            element={
              <PublicLayout>
                <RegisterPage />
              </PublicLayout>
            }
          />
          <Route
            path="/privacy"
            element={
              <PublicLayout>
                <PrivacyPolicyPage />
              </PublicLayout>
            }
          />
          <Route
            path="/terms"
            element={
              <PublicLayout>
                <TermsPage />
              </PublicLayout>
            }
          />

          {/* Admin Routes */}
          <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SiteProvider>
    </AppErrorBoundary>
  );
}
