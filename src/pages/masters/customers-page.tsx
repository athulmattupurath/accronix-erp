import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import {
  createCustomer,
  deleteCustomer,
  listCustomers,
  updateCustomer,
  type Customer,
} from '../../features/customers/customers-api';

function errorMessageOf(error: unknown, fallback: string) {
  return typeof error === 'object' && error !== null && 'error' in error
    ? String((error as { error: unknown }).error)
    : fallback;
}

interface CustomerFormState {
  mode: 'create' | 'edit';
  customerId?: string;
  name: string;
  email: string;
  phone: string;
  gstin: string;
  address: string;
}

const emptyForm: CustomerFormState = {
  mode: 'create',
  name: '',
  email: '',
  phone: '',
  gstin: '',
  address: '',
};

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [form, setForm] = useState<CustomerFormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function loadCustomers() {
    setIsLoading(true);
    try {
      const response = await listCustomers();
      setCustomers(response.data);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to load customers.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadCustomers();
  }, []);

  function openCreateForm() {
    setFormError(null);
    setForm({ ...emptyForm });
  }

  function openEditForm(customer: Customer) {
    setFormError(null);
    setForm({
      mode: 'edit',
      customerId: customer.id,
      name: customer.name,
      email: customer.email ?? '',
      phone: customer.phone ?? '',
      gstin: customer.gstin ?? '',
      address: customer.address ?? '',
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;

    setIsSubmitting(true);
    setFormError(null);

    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      gstin: form.gstin,
      address: form.address,
    };

    try {
      if (form.mode === 'create') {
        await createCustomer(payload);
      } else {
        await updateCustomer(form.customerId!, payload);
      }

      setForm(null);
      await loadCustomers();
    } catch (error) {
      setFormError(errorMessageOf(error, 'Unable to save customer.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(customer: Customer) {
    if (!window.confirm(`Delete ${customer.name}? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteCustomer(customer.id);
      await loadCustomers();
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to delete customer.'));
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-app-primary">Masters</p>
          <h2 className="mt-2 text-3xl font-semibold">Customers</h2>
          <p className="mt-2 max-w-3xl text-sm text-app-text-muted">
            Manage the customer records used across sales and accounting.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/masters"
            className="inline-flex items-center justify-center rounded-xl border border-app-border bg-app-surface px-4 py-2 text-sm font-medium text-app-text transition hover:border-app-primary hover:text-app-primary"
          >
            Back to Masters
          </Link>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center rounded-xl bg-app-primary px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            Add Customer
          </button>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{errorMessage}</div>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-app-border bg-app-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-app-border px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-app-text">Customer Records</p>
            <p className="mt-1 text-sm text-app-text-muted">
              {isLoading ? 'Loading customers...' : `${customers.length} customer(s) found`}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">Loading customers...</div>
        ) : customers.length === 0 ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-app-border text-sm">
              <thead className="bg-slate-50 text-left text-app-text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 text-center font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border">
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="px-5 py-4 font-medium text-app-text">{customer.name}</td>
                    <td className="px-5 py-4 text-app-text-muted">{customer.email ?? '—'}</td>
                    <td className="px-5 py-4 text-app-text-muted">{customer.phone ?? '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditForm(customer)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-app-primary hover:text-app-primary"
                          aria-label={`Edit ${customer.name}`}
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
                          onClick={() => handleDelete(customer)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-red-400 hover:text-red-600"
                          aria-label={`Delete ${customer.name}`}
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
              {form.mode === 'create' ? 'Add Customer' : 'Edit Customer'}
            </h3>

            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="name">
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    className="w-full rounded-xl border border-app-border px-4 py-3 text-sm outline-none transition focus:border-app-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    className="w-full rounded-xl border border-app-border px-4 py-3 text-sm outline-none transition focus:border-app-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="phone">
                    Phone
                  </label>
                  <input
                    id="phone"
                    type="text"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    className="w-full rounded-xl border border-app-border px-4 py-3 text-sm outline-none transition focus:border-app-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="address">
                    Address
                  </label>
                  <textarea
                    id="address"
                    rows={3}
                    value={form.address}
                    onChange={(event) => setForm({ ...form, address: event.target.value })}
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
    </section>
  );
}
