import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../../features/auth/auth-context';
import { deleteDayBookEntries, listDayBookEntries } from '../../features/day-book/day-book-api';
import { buildGroups, currency } from '../../features/day-book/day-book-utils';

export function DayBookListPage() {
  const { user } = useAuth();
  const canDelete = user?.membership?.role === 'super_admin';
  const [entries, setEntries] = useState<Awaited<ReturnType<typeof listDayBookEntries>>['data']>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');
  const [deletingDate, setDeletingDate] = useState<string | null>(null);

  async function loadEntries() {
    try {
      const response = await listDayBookEntries();
      setEntries(response.data);
    } catch (error) {
      setErrorMessage(
        typeof error === 'object' && error !== null && 'error' in error
          ? String(error.error)
          : 'Unable to load Day Book entries.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadEntries();
  }, []);

  async function handleDelete(date: string) {
    if (!window.confirm(`Delete all Day Book entries for ${date}? This cannot be undone.`)) {
      return;
    }

    setDeletingDate(date);
    try {
      await deleteDayBookEntries(date);
      await loadEntries();
    } catch (error) {
      setErrorMessage(
        typeof error === 'object' && error !== null && 'error' in error
          ? String(error.error)
          : 'Unable to delete Day Book entries.',
      );
    } finally {
      setDeletingDate(null);
    }
  }

  const groups = useMemo(() => buildGroups(entries), [entries]);

  const filteredGroups = useMemo(
    () =>
      groups.filter((group) => {
        const matchesFrom = !dateFrom || group.date >= dateFrom;
        const matchesTo = !dateTo || group.date <= dateTo;
        const searchValue = search.trim().toLowerCase();
        const matchesSearch =
          !searchValue ||
          group.date.toLowerCase().includes(searchValue) ||
          group.expenses.some((entry) => entry.accountHead.toLowerCase().includes(searchValue)) ||
          group.incomes.some((entry) => entry.accountHead.toLowerCase().includes(searchValue));

        return matchesFrom && matchesTo && matchesSearch;
      }),
    [dateFrom, dateTo, groups, search],
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-app-primary">Accounting</p>
          <h2 className="mt-2 text-3xl font-semibold">Day Book List</h2>
          <p className="mt-2 max-w-3xl text-sm text-app-text-muted">
            View all saved Day Book dates here, filter them quickly, and open any day to see the full report.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/accounting"
            className="inline-flex items-center justify-center rounded-xl border border-app-border bg-app-surface px-4 py-2 text-sm font-medium text-app-text transition hover:border-app-primary hover:text-app-primary"
          >
            Back to Accounting
          </Link>
          <Link
            to="/accounting/day-book/create"
            className="inline-flex items-center justify-center rounded-xl bg-app-primary px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            Add Day Book
          </Link>
        </div>
      </div>

      <div className="grid gap-4 rounded-3xl border border-app-border bg-app-surface p-5 shadow-sm md:grid-cols-3">
        <label className="space-y-2">
          <span className="text-sm font-medium text-app-text">From Date</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            className="w-full rounded-2xl border border-app-border bg-white px-4 py-3 text-sm outline-none transition focus:border-app-primary"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-app-text">To Date</span>
          <input
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            className="w-full rounded-2xl border border-app-border bg-white px-4 py-3 text-sm outline-none transition focus:border-app-primary"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-app-text">Search</span>
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by date or particulars"
            className="w-full rounded-2xl border border-app-border bg-white px-4 py-3 text-sm outline-none transition focus:border-app-primary"
          />
        </label>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-app-border bg-app-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-app-border px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-app-text">Saved Day Books</p>
            <p className="mt-1 text-sm text-app-text-muted">
              {isLoading ? 'Loading saved days...' : `${filteredGroups.length} day(s) found`}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">Loading Day Book list...</div>
        ) : filteredGroups.length === 0 ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">No Day Book records matched your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-app-border text-sm">
              <thead className="bg-slate-50 text-left text-app-text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Expense Total</th>
                  <th className="px-5 py-3 font-medium">Income Total</th>
                  <th className="px-5 py-3 font-medium">Balance</th>
                  <th className="px-5 py-3 font-medium">Expense Rows</th>
                  <th className="px-5 py-3 font-medium">Income Rows</th>
                  <th className="px-5 py-3 font-medium">Created By</th>
                  <th className="px-5 py-3 text-center font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border">
                {filteredGroups.map((group) => (
                  <tr key={group.date}>
                    <td className="px-5 py-4 font-medium text-app-text">{group.date}</td>
                    <td className="px-5 py-4">{currency(group.totalExpense)}</td>
                    <td className="px-5 py-4">{currency(group.totalIncome)}</td>
                    <td className="px-5 py-4 font-semibold text-app-primary">{currency(group.balance)}</td>
                    <td className="px-5 py-4">{group.expenses.length}</td>
                    <td className="px-5 py-4">{group.incomes.length}</td>
                    <td className="px-5 py-4">{group.createdByNames.join(', ')}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <Link
                          to={`/accounting/day-book/${group.date}/edit`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-app-primary hover:text-app-primary"
                          aria-label={`Edit Day Book for ${group.date}`}
                          title="Edit"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </Link>
                        <Link
                          to={`/accounting/day-book/${group.date}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-app-primary hover:text-app-primary"
                          aria-label={`View Day Book for ${group.date}`}
                          title="View"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </Link>
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(group.date)}
                            disabled={deletingDate === group.date}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-red-500 hover:text-red-600 disabled:opacity-50"
                            aria-label={`Delete Day Book for ${group.date}`}
                            title="Delete"
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M3 6h18" />
                              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6M14 11v6" />
                            </svg>
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
