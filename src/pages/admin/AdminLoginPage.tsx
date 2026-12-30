import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { usePageMeta, useSite } from '../../context/SiteContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { CqrnLogo } from '../../components/CqrnBrand.tsx';
import { ThemeToggle } from '../../components/ThemeToggle.tsx';

type LoginMode = 'login' | 'setup' | 'forgot';

export function AdminLoginPage() {
  const { site, auth, refreshAuth, completeLogin, showPopup, toast } = useSite();
  const navigate = useNavigate();

  const [mode, setMode] = useState<LoginMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  usePageMeta('Administrator Login | CQRN', 'Secure administrator sign-in for CQRN.');

  useEffect(() => {
    void refreshAuth().then((state) => {
      if (state.authenticated) {
        navigate('/admin/dashboard', { replace: true });
      } else if (state.setupRequired) {
        setMode('setup');
      }
    });
  }, [refreshAuth, navigate]);

  const isSetupMode = mode === 'setup' && auth.setupRequired;
  const isForgotMode = mode === 'forgot';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (isSetupMode || (isForgotMode && !auth.envManaged)) {
      if (password.length < 8) {
        setErrorMsg('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isForgotMode) {
        const data = await apiRequest<{
          token: string;
          username: string;
          recoveryCode: string;
          message: string;
        }>('/api/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({
            username,
            recoveryCode,
            newPassword: password,
          }),
        });
        completeLogin(data.token, data.username);
        toast('Password reset successfully.', 'success');
        showPopup({
          type: 'success',
          title: 'Password Reset Complete',
          message:
            'Your password has been updated. Save your new one-time recovery code safely — it will not be shown again.',
          reference: data.recoveryCode,
          referenceLabel: 'New Recovery Code',
          actionLabel: 'Go to Dashboard',
          onAction: () => navigate('/admin/dashboard', { replace: true }),
          closeLabel: 'Close',
        });
        return;
      }

      const endpoint = isSetupMode ? '/api/auth/setup' : '/api/auth/login';
      const data = await apiRequest<{
        token: string;
        username: string;
        recoveryCode?: string;
      }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      completeLogin(data.token, data.username);
      toast(
        isSetupMode ? 'Administrator account created.' : 'Signed in successfully.',
        'success',
      );
      if (isSetupMode && data.recoveryCode) {
        showPopup({
          type: 'success',
          title: 'Save Your Recovery Code',
          message:
            'Store this one-time recovery code safely to use Forgot Password later if needed.',
          reference: data.recoveryCode,
          referenceLabel: 'One-Time Recovery Code',
          actionLabel: 'Open Dashboard',
          onAction: () => navigate('/admin/dashboard', { replace: true }),
          closeLabel: 'Continue',
        });
        navigate('/admin/dashboard', { replace: true });
        return;
      }
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process your request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <img
        src="/assets/aistudio/image_41791803.png"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-right"
      />
      <div
        aria-hidden="true"
        className="cqrn-login-scrim pointer-events-none absolute inset-0"
      />

      <div className="fixed top-4 right-4 z-20 sm:top-5 sm:right-6">
        <ThemeToggle />
      </div>

      <div className="cqrn-login-card relative z-10 mx-auto w-full max-w-md rounded-2xl p-8 backdrop-blur-md">
        <div className="flex flex-col items-center text-center">
          <CqrnLogo logoUrl={site?.settings.logoMediaUrl} sizeClass="h-14 w-14" />
          <h1 className="cqrn-login-heading mt-4 font-display text-2xl font-bold">
            {isForgotMode
              ? 'Forgot Password'
              : isSetupMode
                ? 'Administrator Setup'
                : 'Sign In'}
          </h1>
        </div>

        {isForgotMode && auth.envManaged ? (
          <div className="cqrn-login-info mt-6 space-y-3 rounded-xl border p-4 text-left text-xs leading-relaxed">
            <div className="flex items-start gap-2">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="font-semibold">Managed via Environment Secrets</p>
            </div>
            <p>
              To reset your password, update <strong>ADMIN_PASSWORD_HASH</strong> (or{' '}
              <strong>ADMIN_PASSWORD</strong>) in <strong>Settings → Secrets</strong> and restart.
            </p>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setMode(auth.setupRequired ? 'setup' : 'login');
              }}
              className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center rounded-lg bg-[#0756A5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#07346B]"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <>
            {errorMsg ? (
              <div className="mt-5 rounded-lg border border-[#DC2626]/40 bg-[#FEF2F2] p-3.5 text-sm text-[#7F1D1D]">
                {errorMsg}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-username" className="cqrn-login-label block text-sm font-semibold">
                  Username / Email
                </label>
                <input
                  id="admin-username"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Enter your username or email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="cqrn-login-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 text-sm transition-colors"
                />
              </div>

              {isForgotMode ? (
                <div>
                  <label htmlFor="admin-recovery" className="cqrn-login-label block text-sm font-semibold">
                    Recovery Code
                  </label>
                  <input
                    id="admin-recovery"
                    required
                    autoComplete="one-time-code"
                    placeholder="XXXX-XXXX-XXXX"
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                    className="cqrn-login-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 font-mono text-sm tracking-wider transition-colors"
                  />
                </div>
              ) : null}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="admin-password" className="cqrn-login-label block text-sm font-semibold">
                    {isSetupMode || isForgotMode ? 'New Password' : 'Password'}
                  </label>
                  {!isForgotMode ? (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setPassword('');
                        setConfirmPassword('');
                        setMode('forgot');
                      }}
                      className="cqrn-login-link text-xs font-semibold underline underline-offset-2"
                    >
                      Forgot password?
                    </button>
                  ) : null}
                </div>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={isSetupMode || isForgotMode ? 'new-password' : 'current-password'}
                    placeholder={
                      isSetupMode || isForgotMode ? 'At least 8 characters' : 'Enter your password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="cqrn-login-input w-full rounded-lg py-2.5 pl-3.5 pr-11 text-sm transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="cqrn-login-icon-btn absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {isSetupMode || isForgotMode ? (
                <div>
                  <label htmlFor="admin-confirm" className="cqrn-login-label block text-sm font-semibold">
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="cqrn-login-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 text-sm transition-colors"
                  />
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting || !auth.checked}
                className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#0756A5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#07346B] disabled:opacity-60"
              >
                {isForgotMode ? <KeyRound className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {submitting
                  ? isForgotMode
                    ? 'Resetting...'
                    : isSetupMode
                      ? 'Creating...'
                      : 'Signing In...'
                  : isForgotMode
                    ? 'Reset Password'
                    : isSetupMode
                      ? 'Create Account'
                      : 'Sign In'}
              </button>

              {isForgotMode ? (
                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setRecoveryCode('');
                      setPassword('');
                      setConfirmPassword('');
                      setMode(auth.setupRequired ? 'setup' : 'login');
                    }}
                    className="cqrn-login-link text-xs font-semibold underline underline-offset-2"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : null}
            </form>
          </>
        )}

        <div className="mt-6 border-t border-current/15 pt-5 text-center cqrn-login-muted">
          <Link
            to="/"
            className="cqrn-login-link inline-flex items-center gap-1.5 text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
