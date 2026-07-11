import { type ChangeEvent, type FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { QuickAddModal } from '../../components/form/quick-add-modal';
import { useToast } from '../../components/toast/toast-provider';
import {
  createDayBookEntry,
  listDayBookEntries,
  replaceDayBookEntries,
  type DayBookEntryPayload,
} from '../../features/day-book/day-book-api';
import { buildGroups } from '../../features/day-book/day-book-utils';
import {
  createExpenseParticular,
  listExpenseParticulars,
  type ExpenseParticular,
} from '../../features/expense-particulars/expense-particulars-api';
import {
  createIncomeParticular,
  listIncomeParticulars,
  type IncomeParticular,
} from '../../features/income-particulars/income-particulars-api';

type EntryRow = {
  id: string;
  particulars: string;
  amount: string;
};

type DraftEntryType = 'expense' | 'income';

const baseFieldClassName =
  'w-full rounded-2xl border border-app-border/80 bg-white px-4 py-3 text-sm text-app-text outline-none transition duration-200 placeholder:text-app-text-muted/70 focus:border-app-primary focus:ring-4 focus:ring-app-primary/10';

function sumRows(rows: EntryRow[]) {
  return rows.reduce((total, row) => total + Number(row.amount || 0), 0);
}

function hasRowValue(row: EntryRow) {
  return row.particulars.trim().length > 0 || row.amount.trim().length > 0;
}

function toPayloads(
  entryDate: string,
  rows: EntryRow[],
  voucherType: DayBookEntryPayload['voucherType'],
): DayBookEntryPayload[] {
  return rows
    .filter((row) => row.particulars.trim() && Number(row.amount) > 0)
    .map((row) => ({
      entryDate,
      referenceNo: '',
      voucherType,
      accountHead: row.particulars.trim(),
      paymentMode: 'Cash',
      amount: Number(row.amount).toFixed(2),
      description: row.particulars.trim(),
      notes: '',
    }));
}

export function CreateDayBookPage() {
  const navigate = useNavigate();
  const { date: editDateParam } = useParams();
  const { showToast } = useToast();
  const isEditMode = Boolean(editDateParam);
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));
  const [expenseRows, setExpenseRows] = useState<EntryRow[]>([]);
  const [incomeRows, setIncomeRows] = useState<EntryRow[]>([]);
  const [openingBalance, setOpeningBalance] = useState('');
  const [draftType, setDraftType] = useState<DraftEntryType>('expense');
  const [draftParticulars, setDraftParticulars] = useState('');
  const [draftAmount, setDraftAmount] = useState('');
  const [expenseParticulars, setExpenseParticulars] = useState<ExpenseParticular[]>([]);
  const [incomeParticulars, setIncomeParticulars] = useState<IncomeParticular[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingExisting, setIsLoadingExisting] = useState(Boolean(editDateParam));
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddError, setQuickAddError] = useState<string | null>(null);
  const [isQuickAddSubmitting, setIsQuickAddSubmitting] = useState(false);

  const expenseTotal = useMemo(() => sumRows(expenseRows), [expenseRows]);
  const incomeLinesTotal = useMemo(() => sumRows(incomeRows), [incomeRows]);
  const openingBalanceAmount = Number(openingBalance || 0);
  const totalIncome = openingBalanceAmount + incomeLinesTotal;
  const balanceAmount = totalIncome - expenseTotal;

  async function loadParticulars() {
    try {
      const [expenseResponse, incomeResponse] = await Promise.all([
        listExpenseParticulars(),
        listIncomeParticulars(),
      ]);
      setExpenseParticulars(expenseResponse.data);
      setIncomeParticulars(incomeResponse.data);
    } catch {
      setExpenseParticulars([]);
      setIncomeParticulars([]);
    }
  }

  useEffect(() => {
    void loadParticulars();
  }, []);

  useEffect(() => {
    if (!editDateParam) {
      return;
    }

    async function loadExistingDayBook() {
      try {
        const response = await listDayBookEntries();
        const group = buildGroups(response.data).find((item) => item.date === editDateParam);

        if (!group) {
          setErrorMessage('No Day Book found for the selected date.');
          return;
        }

        const openingBalanceEntry = group.incomes.find((entry) => entry.accountHead === 'Opening Balance');
        const incomeRowsFromEntries = group.incomes
          .filter((entry) => entry.accountHead !== 'Opening Balance')
          .map((entry) => ({
            id: crypto.randomUUID(),
            particulars: entry.accountHead,
            amount: entry.amount,
          }));
        const expenseRowsFromEntries = group.expenses.map((entry) => ({
          id: crypto.randomUUID(),
          particulars: entry.accountHead,
          amount: entry.amount,
        }));

        setEntryDate(group.date);
        setOpeningBalance(openingBalanceEntry?.amount ?? '');
        setExpenseRows(expenseRowsFromEntries);
        setIncomeRows(incomeRowsFromEntries);
      } catch (error) {
        setErrorMessage(
          typeof error === 'object' && error !== null && 'error' in error
            ? String(error.error)
            : 'Unable to load the Day Book for editing.',
        );
      } finally {
        setIsLoadingExisting(false);
      }
    }

    void loadExistingDayBook();
  }, [editDateParam]);

  async function handleQuickAddParticular(name: string) {
    setIsQuickAddSubmitting(true);
    setQuickAddError(null);

    try {
      if (draftType === 'expense') {
        const response = await createExpenseParticular({ name });
        setExpenseParticulars((current) => [...current, response.data]);
        setDraftParticulars(response.data.name);
      } else {
        const response = await createIncomeParticular({ name });
        setIncomeParticulars((current) => [...current, response.data]);
        setDraftParticulars(response.data.name);
      }

      setIsQuickAddOpen(false);
    } catch (error) {
      setQuickAddError(
        error instanceof Error ? error.message : 'Unable to add particular.',
      );
    } finally {
      setIsQuickAddSubmitting(false);
    }
  }

  function resetDraft() {
    setDraftParticulars('');
    setDraftAmount('');
    setDraftType('expense');
  }

  function handleAddEntry() {
    if (!draftParticulars.trim()) {
      setErrorMessage('Enter particulars before adding an entry.');
      setMessage(null);
      return;
    }

    if (Number(draftAmount) <= 0) {
      setErrorMessage('Enter an amount greater than zero before adding an entry.');
      setMessage(null);
      return;
    }

    const nextRow = {
      id: crypto.randomUUID(),
      particulars: draftParticulars.trim(),
      amount: Number(draftAmount).toFixed(2),
    };

    if (draftType === 'expense') {
      setExpenseRows((current) => [...current, nextRow]);
    } else {
      setIncomeRows((current) => [...current, nextRow]);
    }

    resetDraft();
    setMessage(null);
    setErrorMessage(null);
  }

  function removeEntry(type: DraftEntryType, rowId: string) {
    if (type === 'expense') {
      setExpenseRows((current) => current.filter((row) => row.id !== rowId));
    } else {
      setIncomeRows((current) => current.filter((row) => row.id !== rowId));
    }
    setMessage(null);
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    setErrorMessage(null);

    try {
      const payloads = [
        ...toPayloads(entryDate, expenseRows, 'Payment'),
        ...toPayloads(entryDate, incomeRows, 'Receipt'),
      ];

      if (openingBalanceAmount > 0) {
        payloads.unshift({
          entryDate,
          referenceNo: '',
          voucherType: 'Receipt',
          accountHead: 'Opening Balance',
          paymentMode: 'Cash',
          amount: openingBalanceAmount.toFixed(2),
          description: 'Opening Balance',
          notes: '',
        });
      }

      if (payloads.length === 0) {
        throw new Error('Add at least one income or expense line before saving.');
      }

      if (isEditMode && editDateParam) {
        await replaceDayBookEntries(editDateParam, payloads);
        navigate('/accounting/day-book', { replace: true });
      } else {
        const existingEntriesResponse = await listDayBookEntries();
        const existingGroup = buildGroups(existingEntriesResponse.data).find((item) => item.date === entryDate);

        if (existingGroup) {
          const duplicateMessage = 'A Day Book already exists for this date. Please edit the existing one instead.';
          showToast(duplicateMessage, 'error');
          setErrorMessage(null);
          setIsSubmitting(false);
          return;
        }

        await Promise.all(payloads.map((payload) => createDayBookEntry(payload)));
        navigate('/accounting/day-book', { replace: true });
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Failed to save the Day Book sheet.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const filledExpenseRows = expenseRows.filter(hasRowValue).length;
  const filledIncomeRows = incomeRows.filter(hasRowValue).length;
  const totalEntries = filledExpenseRows + filledIncomeRows;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-app-primary">Accounting</p>
          <h2 className="mt-2 text-3xl font-semibold">{isEditMode ? 'Edit Day Book Sheet' : 'Day Book Sheet'}</h2>
          <p className="mt-2 max-w-3xl text-sm text-app-text-muted">
            Record the day close one transaction at a time, keep totals visible as you go, and save the full sheet when the day is complete.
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
            to="/accounting/day-book"
            className="inline-flex items-center justify-center rounded-xl bg-app-primary px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            View Saved Days
          </Link>
        </div>
      </div>

      {isLoadingExisting ? (
        <div className="rounded-3xl border border-app-border bg-app-surface px-5 py-10 text-sm text-app-text-muted shadow-sm">
          Loading Day Book for editing...
        </div>
      ) : (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 rounded-3xl border border-app-border bg-app-surface p-5 shadow-sm md:grid-cols-[240px_240px_minmax(0,1fr)]">
          <label className="rounded-[1.6rem] border border-app-border/70 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-text-muted">Date</span>
            <input
              required
              type="date"
              value={entryDate}
              onChange={(event) => {
                setEntryDate(event.target.value);
                setMessage(null);
                setErrorMessage(null);
              }}
              disabled={isEditMode}
              className={`${baseFieldClassName} mt-2`}
            />
          </label>

          <label className="rounded-[1.6rem] border border-app-border/70 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-text-muted">
              Opening Balance
            </span>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-app-text-muted">
                SAR
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={openingBalance}
                onChange={(event) => {
                  setOpeningBalance(event.target.value);
                  setMessage(null);
                  setErrorMessage(null);
                }}
                placeholder="0.00"
                className={`${baseFieldClassName} pl-14`}
              />
            </div>
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <article className="rounded-2xl bg-rose-50 px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-rose-700">Expense</p>
              <p className="mt-2 text-2xl font-semibold text-rose-900">
                {expenseTotal.toLocaleString('en-US', { style: 'currency', currency: 'SAR' })}
              </p>
            </article>
            <article className="rounded-2xl bg-emerald-50 px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-emerald-700">Income</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-900">
                {totalIncome.toLocaleString('en-US', { style: 'currency', currency: 'SAR' })}
              </p>
            </article>
            <article className="rounded-2xl bg-amber-50 px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-amber-700">Balance</p>
              <p className="mt-2 text-2xl font-semibold text-amber-900">
                {balanceAmount.toLocaleString('en-US', { style: 'currency', currency: 'SAR' })}
              </p>
            </article>
          </div>
        </div>

        <section className="rounded-3xl border border-app-border bg-app-surface p-5 shadow-sm">
          <div className="flex flex-col gap-2 border-b border-app-border pb-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h3 className="text-xl font-semibold text-app-text">Add Entry</h3>
              <p className="mt-1 text-sm text-app-text-muted">
                Enter one transaction at a time, add it to the sheet, then continue with the next one.
              </p>
            </div>
            <p className="text-sm font-medium text-app-text-muted">
              {totalEntries} total entr{totalEntries === 1 ? 'y' : 'ies'} added
            </p>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[180px_minmax(0,1fr)_220px_auto]">
            <label className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-text-muted">
                Type
              </span>
              <select
                value={draftType}
                onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                  setDraftType(event.target.value as DraftEntryType);
                  setDraftParticulars('');
                  setMessage(null);
                  setErrorMessage(null);
                }}
                className={baseFieldClassName}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-text-muted">
                Particulars
              </span>
              <div className="flex items-stretch gap-2">
                <select
                  value={draftParticulars}
                  onChange={(event) => {
                    setDraftParticulars(event.target.value);
                    setMessage(null);
                    setErrorMessage(null);
                  }}
                  className={`${baseFieldClassName} min-w-0 flex-1`}
                >
                  <option value="" disabled>
                    Select a particular
                  </option>
                  {(draftType === 'expense' ? expenseParticulars : incomeParticulars).map((particular) => (
                    <option key={particular.id} value={particular.name}>
                      {particular.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setQuickAddError(null);
                    setIsQuickAddOpen(true);
                  }}
                  aria-label={`Add new ${draftType} particular`}
                  title={`Add new ${draftType} particular`}
                  className="flex shrink-0 items-center justify-center rounded-2xl border border-app-border/80 bg-white px-3 text-app-text-muted transition hover:border-app-primary hover:text-app-primary"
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
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              </div>
            </label>

            <label className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-text-muted">
                Amount
              </span>
              <div className="flex overflow-hidden rounded-2xl border border-app-border/80 bg-white focus-within:border-app-primary focus-within:ring-4 focus-within:ring-app-primary/10">
                <span className="inline-flex min-w-14 items-center justify-center border-r border-app-border/70 bg-slate-50 px-3 text-sm font-semibold text-app-text-muted">
                  SAR
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={draftAmount}
                  onChange={(event) => {
                    setDraftAmount(event.target.value);
                    setMessage(null);
                    setErrorMessage(null);
                  }}
                  placeholder="0.00"
                  className="w-full bg-transparent px-4 py-3 text-right text-sm text-app-text outline-none placeholder:text-app-text-muted/70"
                />
              </div>
            </label>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleAddEntry}
                className="w-full rounded-2xl bg-app-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 lg:w-auto"
              >
                Add Entry
              </button>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-3xl border border-app-border bg-app-surface p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-app-border pb-4">
              <div>
                <h3 className="text-xl font-semibold text-app-text">Expense Entries</h3>
                <p className="mt-1 text-sm text-app-text-muted">{filledExpenseRows} line(s) added</p>
              </div>
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-rose-700">
                Payment
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {expenseRows.length ? expenseRows.map((row, index) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[56px_minmax(0,1fr)_160px_auto] gap-3 rounded-[1.4rem] border border-app-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(248,250,252,0.92)_100%)] p-3 shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
                >
                  <div className="flex items-center justify-center rounded-2xl bg-rose-50 text-sm font-semibold text-rose-700">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-text-muted">
                      Particulars
                    </p>
                    <p className="mt-1 truncate text-sm font-medium text-app-text">{row.particulars}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-text-muted">
                      Amount
                    </p>
                    <p className="mt-1 text-sm font-semibold text-app-text tabular-nums">
                      SAR {Number(row.amount).toFixed(2)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEntry('expense', row.id)}
                    className="rounded-2xl border border-app-border px-3 py-2 text-sm font-medium text-app-text transition hover:border-rose-300 hover:text-rose-700"
                  >
                    Remove
                  </button>
                </div>
              )) : (
                <div className="rounded-2xl border border-dashed border-app-border px-4 py-8 text-center text-sm text-app-text-muted">
                  No expense entries added yet.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-app-border bg-app-surface p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-app-border pb-4">
              <div>
                <h3 className="text-xl font-semibold text-app-text">Income Entries</h3>
                <p className="mt-1 text-sm text-app-text-muted">{filledIncomeRows} line(s) added</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
                Receipt
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {incomeRows.length ? incomeRows.map((row, index) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[56px_minmax(0,1fr)_160px_auto] gap-3 rounded-[1.4rem] border border-app-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(248,250,252,0.92)_100%)] p-3 shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
                >
                  <div className="flex items-center justify-center rounded-2xl bg-emerald-50 text-sm font-semibold text-emerald-700">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-text-muted">
                      Particulars
                    </p>
                    <p className="mt-1 truncate text-sm font-medium text-app-text">{row.particulars}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-text-muted">
                      Amount
                    </p>
                    <p className="mt-1 text-sm font-semibold text-app-text tabular-nums">
                      SAR {Number(row.amount).toFixed(2)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEntry('income', row.id)}
                    className="rounded-2xl border border-app-border px-3 py-2 text-sm font-medium text-app-text transition hover:border-emerald-300 hover:text-emerald-700"
                  >
                    Remove
                  </button>
                </div>
              )) : (
                <div className="rounded-2xl border border-dashed border-app-border px-4 py-8 text-center text-sm text-app-text-muted">
                  No income entries added yet.
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="rounded-3xl border border-app-border bg-app-surface p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-app-text-muted">
              Save this day exactly like the client’s manual sheet. Saved days can be listed, printed, and downloaded from the next screen.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-2xl bg-app-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {isSubmitting ? (isEditMode ? 'Updating Day Book...' : 'Saving Day Book...') : (isEditMode ? 'Update Day Book' : 'Save Day Book')}
            </button>
          </div>

          {message ? (
            <div className="mt-4 rounded-2xl bg-app-success-soft px-4 py-3 text-sm text-emerald-700">
              {message}
            </div>
          ) : null}

          {errorMessage ? (
            <div className="mt-4 rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          ) : null}
        </div>
      </form>
      )}

      {isQuickAddOpen ? (
        <QuickAddModal
          title={`Add ${draftType === 'expense' ? 'Expense' : 'Income'} Particular`}
          label="Particular name"
          isSubmitting={isQuickAddSubmitting}
          errorMessage={quickAddError}
          onSubmit={handleQuickAddParticular}
          onClose={() => setIsQuickAddOpen(false)}
        />
      ) : null}
    </section>
  );
}
