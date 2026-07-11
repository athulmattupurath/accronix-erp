import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { QuickAddModal } from '../../components/form/quick-add-modal';
import { SearchableSelect } from '../../components/form/searchable-select';
import {
  createIncome,
  deleteIncome,
  listIncomes,
  updateIncome,
  type Income,
} from '../../features/incomes/incomes-api';
import {
  createIncomeParticular,
  listIncomeParticulars,
  type IncomeParticular,
} from '../../features/income-particulars/income-particulars-api';

function errorMessageOf(error: unknown, fallback: string) {
  return typeof error === 'object' && error !== null && 'error' in error
    ? String((error as { error: unknown }).error)
    : fallback;
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

interface IncomeFormState {
  mode: 'create' | 'edit';
  incomeId?: string;
  date: string;
  particularId: string;
  amount: string;
  notes: string;
}

const emptyForm: IncomeFormState = {
  mode: 'create',
  date: todayDate(),
  particularId: '',
  amount: '',
  notes: '',
};

export function IncomesPage() {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [particulars, setParticulars] = useState<IncomeParticular[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [form, setForm] = useState<IncomeFormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddError, setQuickAddError] = useState<string | null>(null);
  const [isQuickAddSubmitting, setIsQuickAddSubmitting] = useState(false);

  async function loadIncomes() {
    setIsLoading(true);
    try {
      const response = await listIncomes();
      setIncomes(response.data);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to load incomes.'));
    } finally {
      setIsLoading(false);
    }
  }

  async function loadParticulars() {
    try {
      const response = await listIncomeParticulars();
      setParticulars(response.data);
    } catch {
      setParticulars([]);
    }
  }

  useEffect(() => {
    void loadIncomes();
    void loadParticulars();
  }, []);

  function openCreateForm() {
    setFormError(null);
    setForm({ ...emptyForm, date: todayDate() });
  }

  function openEditForm(income: Income) {
    setFormError(null);
    setForm({
      mode: 'edit',
      incomeId: income.id,
      date: income.date,
      particularId: income.particularId,
      amount: income.amount,
      notes: income.notes ?? '',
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
        await createIncome(payload);
      } else {
        await updateIncome(form.incomeId!, payload);
      }

      setForm(null);
      await loadIncomes();
    } catch (error) {
      setFormError(errorMessageOf(error, 'Unable to save income.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleQuickAddParticular(name: string) {
    setIsQuickAddSubmitting(true);
    setQuickAddError(null);

    try {
      const response = await createIncomeParticular({ name });
      setParticulars((current) => [...current, response.data]);
      setForm((current) => (current ? { ...current, particularId: response.data.id } : current));
      setIsQuickAddOpen(false);
    } catch (error) {
      setQuickAddError(errorMessageOf(error, 'Unable to add particular.'));
    } finally {
      setIsQuickAddSubmitting(false);
    }
  }

  async function handleDelete(income: Income) {
    if (!window.confirm(`Delete income "${income.particular}"? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteIncome(income.id);
      await loadIncomes();
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to delete income.'));
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-app-primary">Accounting</p>
          <h2 className="mt-2 text-3xl font-semibold">Incomes</h2>
          <p className="mt-2 max-w-3xl text-sm text-app-text-muted">
            Record and manage incomes. Each income is also posted to the Day Book automatically.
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
            Add Income
          </button>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{errorMessage}</div>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-app-border bg-app-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-app-border px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-app-text">Income Records</p>
            <p className="mt-1 text-sm text-app-text-muted">
              {isLoading ? 'Loading incomes...' : `${incomes.length} income(s) found`}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">Loading incomes...</div>
        ) : incomes.length === 0 ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">No incomes found.</div>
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
                {incomes.map((income) => (
                  <tr key={income.id}>
                    <td className="px-5 py-4 font-medium text-app-text">{income.particular}</td>
                    <td className="px-5 py-4 text-app-text-muted">{income.amount}</td>
                    <td className="px-5 py-4 text-app-text-muted">{income.date}</td>
                    <td className="px-5 py-4 text-app-text-muted">{income.notes ?? '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditForm(income)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-app-primary hover:text-app-primary"
                          aria-label={`Edit ${income.particular}`}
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
                          onClick={() => handleDelete(income)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-red-400 hover:text-red-600"
                          aria-label={`Delete ${income.particular}`}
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
              {form.mode === 'create' ? 'Add Income' : 'Edit Income'}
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
                    createNewLabel="Add new income particular"
                  />
                  {particulars.length === 0 ? (
                    <p className="mt-2 text-xs text-app-text-muted">
                      No income particulars found. Add one under Masters → Income Particulars first.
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
          title="Add Income Particular"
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
