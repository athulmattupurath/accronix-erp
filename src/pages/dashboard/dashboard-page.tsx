import { Link } from 'react-router-dom';

const stats = [
  {
    label: 'Companies',
    value: '01',
    to: '/masters',
    tone: 'bg-app-primary-soft text-app-primary',
  },
  {
    label: 'Active Users',
    value: '03',
    to: '/masters',
    tone: 'bg-app-success-soft text-emerald-700',
  },
  {
    label: 'Pending Tasks',
    value: '07',
    to: '/reports',
    tone: 'bg-app-warning-soft text-amber-700',
  },
];

export function DashboardPage() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="mt-1 text-sm text-app-text-muted">
          This is the initial project setup dashboard shell. We’ll replace these
          placeholders with real accounting widgets in later features.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className="rounded-2xl border border-app-border bg-app-surface p-5 shadow-sm"
          >
            <p className="text-sm text-app-text-muted">{stat.label}</p>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-3xl font-semibold">{stat.value}</p>
              <Link to={stat.to} className={`rounded-full px-3 py-1 text-xs font-semibold transition hover:opacity-75 ${stat.tone}`}>
                Setup
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
