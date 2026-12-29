import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { usePageMeta, useSite } from '../../context/SiteContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { CqrnLogo } from '../../components/CqrnBrand.tsx';

export function AdminLoginPage() {
  const { site, auth, refreshAuth, completeLogin, toast } = useSite();
  const navigate = useNavigate();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  usePageMeta('Administrator Login | CQRN', 'Secure administrator sign-in for CQRN content management.');

  useEffect(() => {
    void refreshAuth().then((state) => {
      if (state.authenticated) {
        navigate('/admin/dashboard', { replace: true });
      }
    });
  }, [refreshAuth, navigate]);

  const isSetupMode = auth.checked && auth.setupRequired;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (isSetupMode) {
      if (password.length < 8) {
        setErrorMsg('Administrator password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint = isSetupMode ? '/api/auth/setup' : '/api/auth/login';
      const data = await apiRequest<{ token: string; username: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      completeLogin(data.token, data.username);
      toast(
        isSetupMode ? 'Administrator account created and signed in.' : 'Signed in successfully.',
        'success',
      );
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7FAFD] cqrn-lattice px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#0756A5]/15 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <CqrnLogo logoUrl={site?.settings.logoMediaUrl} sizeClass="h-14 w-14" />
          <h1 className="mt-4 font-display text-2xl font-bold text-[#07346B]">
            {isSetupMode ? 'Administrator Setup' : 'Administrator Login'}
          </h1>
          <p className="mt-1.5 text-sm text-[#687586]">
            {isSetupMode
              ? 'Create the initial CQRN administrator account to lock and protect the dashboard.'
              : 'Sign in to manage Centre for Qur’anic Reciters, Nigeria content and registrations.'}
          </p>
        </div>

        {isSetupMode ? (
          <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-[#0756A5]/20 bg-[#EAF4FF] p-3.5 text-xs leading-relaxed text-[#07346B]">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#0756A5]" />
            <span>
              First-run setup: no environment passcode is configured yet. Choose a strong username and password (8+ characters). Your password is hashed on the server and this setup screen locks immediately afterward.
            </span>
          </div>
        ) : null}

        {errorMsg ? (
          <div className="mt-5 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] p-3.5 text-sm text-[#7F1D1D]">
            {errorMsg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-username" className="block text-sm font-semibold text-[#202B3C]">
              Username or Email
            </label>
            <input
              id="admin-username"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-semibold text-[#202B3C]">
              {isSetupMode ? 'New Password' : 'Password'}
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] py-2.5 pl-3.5 pr-11 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#687586] hover:text-[#07346B]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {isSetupMode ? (
            <div>
              <label htmlFor="admin-confirm" className="block text-sm font-semibold text-[#202B3C]">
                Confirm Password
              </label>
              <input
                id="admin-confirm"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
              />
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting || !auth.checked}
            className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#0756A5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#07346B] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {submitting
              ? isSetupMode
                ? 'Creating Account...'
                : 'Signing In...'
              : isSetupMode
                ? 'Create Admin Account & Sign In'
                : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#0756A5]/10 pt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0756A5] hover:text-[#07346B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
