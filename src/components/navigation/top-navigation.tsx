import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../../features/auth/auth-context';

interface TopNavigationProps {
  onMenuButtonClick: () => void;
}

export function TopNavigation({ onMenuButtonClick }: TopNavigationProps) {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleLogout() {
    await logoutUser();
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-10 border-b border-app-border bg-app-surface/95 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuButtonClick}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-app-border text-app-text lg:hidden"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="hidden min-w-0 sm:block">
            <p className="text-sm font-medium text-app-text">Welcome back</p>
            <p className="truncate text-sm text-app-text-muted">
              Production-ready accounting foundation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((current) => !current)}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              className="flex items-center gap-2 rounded-full bg-app-primary-soft px-3 py-1 text-sm font-medium text-app-primary transition hover:opacity-90"
            >
              {user?.user.fullName ?? 'Admin'}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {isMenuOpen ? (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-app-border bg-app-surface py-1 shadow-lg"
              >
                <div className="border-b border-app-border px-4 py-2">
                  <p className="truncate text-sm font-medium text-app-text">{user?.user.fullName ?? 'Admin'}</p>
                  <p className="truncate text-xs text-app-text-muted">{user?.user.email ?? ''}</p>
                </div>
                <Link
                  to="/profile"
                  role="menuitem"
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-4 py-2 text-sm text-app-text hover:bg-app-bg"
                >
                  Profile
                </Link>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-app-border px-3 py-2 text-sm font-medium text-app-text"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
