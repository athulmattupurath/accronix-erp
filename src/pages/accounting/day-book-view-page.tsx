import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { listDayBookEntries } from '../../features/day-book/day-book-api';
import {
  buildGroups,
  currency,
  downloadCsvGroup,
  printGroup,
} from '../../features/day-book/day-book-utils';

function formatDisplayDate(value: string) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function DayBookViewPage() {
  const { date = '' } = useParams();
  const [entries, setEntries] = useState<Awaited<ReturnType<typeof listDayBookEntries>>['data']>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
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

    void loadEntries();
  }, []);

  const group = useMemo(
    () => buildGroups(entries).find((item) => item.date === date) ?? null,
    [date, entries],
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-app-primary">Accounting</p>
          <h2 className="mt-2 text-4xl font-semibold tracking-tight">Day Book Details</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-app-text-muted">
            Review the full daily book in a cleaner report view with quick actions for editing,
            exporting, and printing.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/accounting/day-book"
            className="inline-flex items-center justify-center rounded-2xl border border-app-border bg-app-surface px-4 py-2.5 text-sm font-medium text-app-text shadow-sm transition hover:-translate-y-0.5 hover:border-app-primary hover:text-app-primary"
          >
            Back to Day Book List
          </Link>
          <Link
            to="/accounting/day-book/create"
            className="inline-flex items-center justify-center rounded-2xl bg-app-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:opacity-90"
          >
            Add Day Book
          </Link>
          {date ? (
            <Link
              to={`/accounting/day-book/${date}/edit`}
              className="inline-flex items-center justify-center rounded-2xl border border-app-border bg-app-primary-soft px-4 py-2.5 text-sm font-medium text-app-primary shadow-sm transition hover:-translate-y-0.5 hover:opacity-90"
            >
              Edit Day Book
            </Link>
          ) : null}
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      ) : null}

      {isLoading ? (
        <div className="rounded-3xl border border-app-border bg-app-surface px-5 py-10 text-sm text-app-text-muted shadow-sm">
          Loading Day Book details...
        </div>
      ) : !group ? (
        <div className="rounded-3xl border border-app-border bg-app-surface px-5 py-10 text-sm text-app-text-muted shadow-sm">
          No Day Book found for this date.
        </div>
      ) : (
        <article className="overflow-hidden rounded-[2rem] border border-app-border bg-app-surface shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
          <div className="relative overflow-hidden border-b border-app-border bg-[radial-gradient(circle_at_top_left,rgba(250,204,21,0.18),transparent_30%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.16),transparent_28%),linear-gradient(135deg,#fffdf7_0%,#f8fbff_55%,#f2fbf5_100%)] px-6 py-6 md:px-8 md:py-8">
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-app-border to-transparent" />
            <div className="flex flex-col gap-6">
              <div className="min-w-0 flex-1 space-y-5">
                <div>
                  <span className="inline-flex rounded-full border border-app-primary/15 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-app-primary shadow-sm backdrop-blur">
                    Daily Report
                  </span>
                  <h3 className="mt-4 text-3xl font-semibold tracking-tight text-app-text md:text-[2.2rem]">
                    Day Book Overview
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-app-text-muted">
                    A clean snapshot of all income and expense movements recorded for this day.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <article className="rounded-[1.5rem] border border-rose-100 bg-white/90 p-5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-rose-700">
                      Expense Total
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight text-rose-900">
                      {currency(group.totalExpense)}
                    </p>
                    <p className="mt-2 text-xs text-rose-700/80">Outgoing amount booked for the day</p>
                  </article>
                  <article className="rounded-[1.5rem] border border-emerald-100 bg-white/90 p-5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                      Income Total
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight text-emerald-900">
                      {currency(group.totalIncome)}
                    </p>
                    <p className="mt-2 text-xs text-emerald-700/80">Incoming amount available in the book</p>
                  </article>
                  <article className="rounded-[1.5rem] border border-amber-100 bg-[linear-gradient(135deg,rgba(255,251,235,0.95),rgba(255,255,255,0.98))] p-5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700">
                      Net Balance
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight text-amber-900">
                      {currency(group.balance)}
                    </p>
                    <p className="mt-2 text-xs text-amber-700/80">Closing difference between income and expense</p>
                  </article>
                  <article className="rounded-[1.5rem] border border-slate-200/80 bg-white/90 p-5 shadow-[0_14px_34px_rgba(15,23,42,0.07)] backdrop-blur">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-app-text-muted">
                      Report Date
                    </p>
                    <p className="mt-3 text-[1.45rem] font-semibold tracking-tight text-app-text">
                      {formatDisplayDate(group.date)}
                    </p>
                    <div className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                      {group.date}
                    </div>
                  </article>
                </div>
              </div>

              <div className="flex w-full flex-wrap gap-3 xl:justify-end">
                <button
                  type="button"
                  onClick={() => downloadCsvGroup(group)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl border border-app-border bg-white px-4 py-2.5 text-sm font-medium text-app-text shadow-sm transition hover:-translate-y-0.5 hover:border-app-primary hover:text-app-primary xl:min-w-[180px] xl:max-w-[220px] xl:flex-none"
                >
                  Download CSV
                </button>
                <button
                  type="button"
                  onClick={() => printGroup(group)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl bg-app-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:opacity-90 xl:min-w-[180px] xl:max-w-[220px] xl:flex-none"
                >
                  Print Report
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <div className="grid gap-6 xl:grid-cols-2">
              <section className="overflow-hidden rounded-[1.75rem] border border-rose-100 bg-[linear-gradient(180deg,rgba(255,245,245,0.92),rgba(255,255,255,1))] shadow-sm">
                <div className="flex items-start justify-between gap-4 border-b border-rose-100 px-5 py-5">
                  <div>
                    <p className="text-xl font-semibold text-slate-950">Expense Ledger</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {group.expenses.length} line item(s) recorded on the outgoing side
                    </p>
                  </div>
                  <div className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
                    {currency(group.totalExpense)}
                  </div>
                </div>

                <div className="px-5 py-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_140px] gap-3 border-b border-rose-100 pb-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                    <p>Particulars</p>
                    <p className="text-right">Amount</p>
                  </div>

                  <div className="divide-y divide-rose-100/80">
                    {group.expenses.length === 0 ? (
                      <div className="py-8 text-sm text-app-text-muted">No expense entries were recorded for this date.</div>
                    ) : (
                      group.expenses.map((expense, index) => (
                        <div
                          key={`${expense.accountHead}-${index}`}
                          className="grid grid-cols-[minmax(0,1fr)_140px] gap-3 py-4"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-app-text">{expense.accountHead}</p>
                          </div>
                          <p className="text-right font-semibold text-slate-800">
                            {currency(Number(expense.amount))}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-[minmax(0,1fr)_140px] gap-3 border-t border-rose-100 bg-rose-50/80 px-5 py-4">
                  <p className="font-semibold text-rose-900">Total Expense</p>
                  <p className="text-right text-lg font-bold text-rose-900">
                    {currency(group.totalExpense)}
                  </p>
                </div>
              </section>

              <section className="overflow-hidden rounded-[1.75rem] border border-emerald-100 bg-[linear-gradient(180deg,rgba(240,253,244,0.9),rgba(255,255,255,1))] shadow-sm">
                <div className="flex items-start justify-between gap-4 border-b border-emerald-100 px-5 py-5">
                  <div>
                    <p className="text-xl font-semibold text-slate-950">Income Ledger</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {group.incomes.length} line item(s) recorded on the incoming side
                    </p>
                  </div>
                  <div className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    {currency(group.totalIncome)}
                  </div>
                </div>

                <div className="px-5 py-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_140px] gap-3 border-b border-emerald-100 pb-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                    <p>Particulars</p>
                    <p className="text-right">Amount</p>
                  </div>

                  <div className="divide-y divide-emerald-100/80">
                    {group.incomes.length === 0 ? (
                      <div className="py-8 text-sm text-app-text-muted">No income entries were recorded for this date.</div>
                    ) : (
                      group.incomes.map((income, index) => (
                        <div
                          key={`${income.accountHead}-${index}`}
                          className="grid grid-cols-[minmax(0,1fr)_140px] gap-3 py-4"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-app-text">{income.accountHead}</p>
                          </div>
                          <p className="text-right font-semibold text-slate-800">
                            {currency(Number(income.amount))}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="border-t border-emerald-100 bg-emerald-50/70 px-5 py-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_140px] gap-3">
                    <p className="font-semibold text-emerald-900">Total Income</p>
                    <p className="text-right text-lg font-bold text-emerald-900">
                      {currency(group.totalIncome)}
                    </p>
                  </div>
                  <div className="mt-4 grid grid-cols-[minmax(0,1fr)_140px] gap-3 rounded-2xl bg-white/70 px-4 py-4">
                    <p className="font-semibold text-amber-900">Closing Balance</p>
                    <p className="text-right text-lg font-bold text-amber-900">
                      {currency(group.balance)}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
