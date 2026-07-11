import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../../features/auth/auth-context';
import { getCompanyBranding, type CompanyBranding } from '../../features/company/company-api';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithPassword, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [branding, setBranding] = useState<CompanyBranding | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadBranding() {
      try {
        const response = await getCompanyBranding();
        if (isMounted) {
          setBranding(response.data);
        }
      } catch {
        // Ignore — fall back to the default icon and title.
      }
    }

    void loadBranding();

    return () => {
      isMounted = false;
    };
  }, []);

  const redirectPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/';

  if (isAuthenticated) {
    navigate(redirectPath, { replace: true });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await loginWithPassword({
        email,
        password,
      });

      navigate(redirectPath, { replace: true });
    } catch (caughtError) {
      const message =
        typeof caughtError === 'object' &&
        caughtError !== null &&
        'error' in caughtError &&
        typeof caughtError.error === 'string'
          ? caughtError.error
          : 'Unable to sign in. Please check your credentials.';

      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-app-bg px-4">
      <section className="w-full max-w-md rounded-2xl border border-app-border bg-app-surface p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          {branding?.logoDataUrl ? (
            <img
              src={branding.logoDataUrl}
              alt={`${branding.name} logo`}
              className="h-20 w-40 rounded-xl object-contain"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-app-primary-soft text-app-primary">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M3 9h18" />
                <path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" />
              </svg>
            </div>
          )}
          <h1 className="mt-4 text-2xl font-semibold">Welcome back</h1>
          <p className="mt-1 text-sm text-app-text-muted">Sign in to continue to your account</p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@company.com"
              className="w-full rounded-xl border border-app-border px-4 py-3 outline-none transition focus:border-app-primary"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-app-border px-4 py-3 pr-11 outline-none transition focus:border-app-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-app-text-muted transition hover:text-app-text"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="M3 3l18 18" />
                    <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
                    <path d="M9.36 5.11A9.7 9.7 0 0 1 12 5c5 0 9 4.5 10 7a13.2 13.2 0 0 1-2.28 3.53M6.61 6.61C4.6 7.9 3 10 2 12c1 2.5 5 7 10 7a9.7 9.7 0 0 0 4.31-1" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7s-9-4.5-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-app-text-muted" htmlFor="remember-me">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="h-4 w-4 rounded border-app-border text-app-primary focus:ring-app-primary"
              />
              Remember me
            </label>
            <a href="/forgot-password" className="font-medium text-app-primary hover:underline">
              Forgot password?
            </a>
          </div>

          {error ? (
            <div className="rounded-xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{error}</div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-app-primary px-4 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Continue'}
          </button>
        </form>
      </section>
    </main>
  );
}
