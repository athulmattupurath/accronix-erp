import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { QuickAddModal } from '../../components/form/quick-add-modal';
import { SearchableSelect } from '../../components/form/searchable-select';
import {
  createExpense,
  deleteExpense,
  listExpenses,
  updateExpense,
  type Expense,
} from '../../features/expenses/expenses-api';
import {
  createExpenseParticular,
  listExpenseParticulars,
  type ExpenseParticular,
} from '../../features/expense-particulars/expense-particulars-api';

function errorMessageOf(error: unknown, fallback: string) {
  return typeof error === 'object' && error !== null && 'error' in error
    ? String((error as { error: unknown }).error)
    : fallback;
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

interface ExpenseFormState {
  mode: 'create' | 'edit';
  expenseId?: string;
  date: string;
  particularId: string;
  amount: string;
  notes: string;
}

const emptyForm: ExpenseFormState = {
  mode: 'create',
  date: todayDate(),
  particularId: '',
  amount: '',
  notes: '',
};

export function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [particulars, setParticulars] = useState<ExpenseParticular[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [form, setForm] = useState<ExpenseFormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddError, setQuickAddError] = useState<string | null>(null);
  const [isQuickAddSubmitting, setIsQuickAddSubmitting] = useState(false);

  async function loadExpenses() {
    setIsLoading(true);
    try {
      const response = await listExpenses();
      setExpenses(response.data);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to load expenses.'));
    } finally {
      setIsLoading(false);
    }
  }

  async function loadParticulars() {
    try {
      const response = await listExpenseParticulars();
      setParticulars(response.data);
    } catch {
      setParticulars([]);
    }
  }

  useEffect(() => {
    void loadExpenses();
    void loadParticulars();
  }, []);

  function openCreateForm() {
    setFormError(null);
    setForm({ ...emptyForm, date: todayDate() });
  }

  function openEditForm(expense: Expense) {
    setFormError(null);
    setForm({
      mode: 'edit',
      expenseId: expense.id,
      date: expense.date,
      particularId: expense.particularId,
      amount: expense.amount,
      notes: expense.notes ?? '',
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;

    setIsSubmitting(true);
    setFormError(null);

    const payload = {
      date: form.date,
      particularId: form.particularId,
      amount: form.amount,
      notes: form.notes,
    };

    try {
      if (form.mode === 'create') {
        await createExpense(payload);
      } else {
        await updateExpense(form.expenseId!, payload);
      }

      setForm(null);
      await loadExpenses();
    } catch (error) {
      setFormError(errorMessageOf(error, 'Unable to save expense.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleQuickAddParticular(name: string) {
    setIsQuickAddSubmitting(true);
    setQuickAddError(null);

    try {
      const response = await createExpenseParticular({ name });
      setParticulars((current) => [...current, response.data]);
      setForm((current) => (current ? { ...current, particularId: response.data.id } : current));
      setIsQuickAddOpen(false);
    } catch (error) {
      setQuickAddError(errorMessageOf(error, 'Unable to add particular.'));
    } finally {
      setIsQuickAddSubmitting(false);
    }
  }

  async function handleDelete(expense: Expense) {
    if (!window.confirm(`Delete expense "${expense.particular}"? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteExpense(expense.id);
      await loadExpenses();
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to delete expense.'));
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-app-primary">Accounting</p>
          <h2 className="mt-2 text-3xl font-semibold">Expenses</h2>
          <p className="mt-2 max-w-3xl text-sm text-app-text-muted">
            Record and manage expenses. Each expense is also posted to the Day Book automatically.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/general-payment"
            className="inline-flex items-center justify-center rounded-xl border border-app-border bg-app-surface px-4 py-2 text-sm font-medium text-app-text transition hover:border-app-primary hover:text-app-primary"
          >
            Back to General Payment
          </Link>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center rounded-xl bg-app-primary px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            Add Expense
          </button>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{errorMessage}</div>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-app-border bg-app-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-app-border px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-app-text">Expense Records</p>
            <p className="mt-1 text-sm text-app-text-muted">
              {isLoading ? 'Loading expenses...' : `${expenses.length} expense(s) found`}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">Loading expenses...</div>
        ) : expenses.length === 0 ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">No expenses found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-app-border text-sm">
              <thead className="bg-slate-50 text-left text-app-text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Particular</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Notes</th>
                  <th className="px-5 py-3 text-center font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border">
                {expenses.map((expense) => (
                  <tr key={expense.id}>
                    <td className="px-5 py-4 font-medium text-app-text">{expense.particular}</td>
                    <td className="px-5 py-4 text-app-text-muted">{expense.amount}</td>
                    <td className="px-5 py-4 text-app-text-muted">{expense.date}</td>
                    <td className="px-5 py-4 text-app-text-muted">{expense.notes ?? '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditForm(expense)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-app-primary hover:text-app-primary"
                          aria-label={`Edit ${expense.particular}`}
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
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(expense)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-red-400 hover:text-red-600"
                          aria-label={`Delete ${expense.particular}`}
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
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {form ? (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-2xl rounded-2xl border border-app-border bg-app-surface p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-app-text">
              {form.mode === 'create' ? 'Add Expense' : 'Edit Expense'}
            </h3>

            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="particular">
                    Particular
                  </label>
                  <SearchableSelect
                    id="particular"
                    value={form.particularId}
                    onChange={(particularId) => setForm({ ...form, particularId })}
                    options={particulars.map((particular) => ({ id: particular.id, label: particular.name }))}
                    placeholder="Select a particular"
                    emptyMessage="No matching particulars."
                    onCreateNew={() => {
                      setQuickAddError(null);
                      setIsQuickAddOpen(true);
                    }}
                    createNewLabel="Add new expense particular"
                  />
                  {particulars.length === 0 ? (
                    <p className="mt-2 text-xs text-app-text-muted">
                      No expense particulars found. Add one under Masters → Expense Particulars first.
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="amount">
                    Amount
                  </label>
                  <input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={form.amount}
                    onChange={(event) => setForm({ ...form, amount: event.target.value })}
                    className="w-full rounded-xl border border-app-border px-4 py-3 text-sm outline-none transition focus:border-app-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="date">
                    Date
                  </label>
                  <input
                    id="date"
                    type="date"
                    required
                    value={form.date}
                    onChange={(event) => setForm({ ...form, date: event.target.value })}
                    className="w-full rounded-xl border border-app-border px-4 py-3 text-sm outline-none transition focus:border-app-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="notes">
                    Notes
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={form.notes}
                    onChange={(event) => setForm({ ...form, notes: event.target.value })}
                    className="w-full rounded-xl border border-app-border px-4 py-3 text-sm outline-none transition focus:border-app-primary"
                  />
                </div>
              </div>

              {formError ? (
                <div className="rounded-xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{formError}</div>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setForm(null)}
                  className="rounded-xl border border-app-border px-4 py-2 text-sm font-medium text-app-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-app-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                >
                  {isSubmitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {isQuickAddOpen ? (
        <QuickAddModal
          title="Add Expense Particular"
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
