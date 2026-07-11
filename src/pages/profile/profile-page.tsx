import { useAuth } from '../../features/auth/auth-context';

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Profile</h2>
        <p className="mt-1 text-sm text-app-text-muted">Your account details and current company.</p>
      </div>

      <div className="max-w-xl rounded-2xl border border-app-border bg-app-surface p-6 shadow-sm">
        <dl className="divide-y divide-app-border">
          <div className="flex items-center justify-between py-3">
            <dt className="text-sm font-medium text-app-text-muted">Full Name</dt>
            <dd className="text-sm font-semibold text-app-text">{user?.user.fullName ?? '-'}</dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="text-sm font-medium text-app-text-muted">Email</dt>
            <dd className="text-sm font-semibold text-app-text">{user?.user.email ?? '-'}</dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="text-sm font-medium text-app-text-muted">Company</dt>
            <dd className="text-sm font-semibold text-app-text">{user?.company?.name ?? '-'}</dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="text-sm font-medium text-app-text-muted">Role</dt>
            <dd className="text-sm font-semibold capitalize text-app-text">{user?.membership?.role ?? '-'}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
