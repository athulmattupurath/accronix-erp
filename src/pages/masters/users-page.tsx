import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import {
  createCompanyUser,
  deactivateCompanyUser,
  listCompanyUsers,
  reactivateCompanyUser,
  updateCompanyUser,
  type CompanyRole,
  type CompanyUser,
} from '../../features/users/users-api';

const ROLES: CompanyRole[] = ['super_admin', 'admin', 'manager', 'staff'];

function errorMessageOf(error: unknown, fallback: string) {
  return typeof error === 'object' && error !== null && 'error' in error
    ? String((error as { error: unknown }).error)
    : fallback;
}

interface UserFormState {
  mode: 'create' | 'edit';
  userId?: string;
  fullName: string;
  email: string;
  password: string;
  role: CompanyRole;
}

const emptyForm: UserFormState = {
  mode: 'create',
  fullName: '',
  email: '',
  password: '',
  role: 'staff',
};

export function UsersPage() {
  const [users, setUsers] = useState<CompanyUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [form, setForm] = useState<UserFormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function loadUsers() {
    setIsLoading(true);
    try {
      const response = await listCompanyUsers();
      setUsers(response.data);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to load users.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  function openCreateForm() {
    setFormError(null);
    setForm({ ...emptyForm });
  }

  function openEditForm(user: CompanyUser) {
    setFormError(null);
    setForm({
      mode: 'edit',
      userId: user.id,
      fullName: user.fullName,
      email: user.email,
      password: '',
      role: user.role,
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;

    setIsSubmitting(true);
    setFormError(null);

    try {
      if (form.mode === 'create') {
        await createCompanyUser({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          role: form.role,
        });
      } else {
        await updateCompanyUser(form.userId!, {
          fullName: form.fullName,
          role: form.role,
          ...(form.password ? { password: form.password } : {}),
        });
      }

      setForm(null);
      await loadUsers();
    } catch (error) {
      setFormError(errorMessageOf(error, 'Unable to save user.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeactivate(user: CompanyUser) {
    if (!window.confirm(`Deactivate ${user.fullName}? They will no longer be able to sign in.`)) {
      return;
    }

    try {
      await deactivateCompanyUser(user.id);
      await loadUsers();
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to deactivate user.'));
    }
  }

  async function handleReactivate(user: CompanyUser) {
    try {
      await reactivateCompanyUser(user.id);
      await loadUsers();
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to reactivate user.'));
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-app-primary">Masters</p>
          <h2 className="mt-2 text-3xl font-semibold">Users</h2>
          <p className="mt-2 max-w-3xl text-sm text-app-text-muted">
            Manage the people who have access to this company and their roles.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/settings"
            className="inline-flex items-center justify-center rounded-xl border border-app-border bg-app-surface px-4 py-2 text-sm font-medium text-app-text transition hover:border-app-primary hover:text-app-primary"
          >
            Back to Settings
          </Link>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center rounded-xl bg-app-primary px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            Add User
          </button>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{errorMessage}</div>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-app-border bg-app-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-app-border px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-app-text">Company Members</p>
            <p className="mt-1 text-sm text-app-text-muted">
              {isLoading ? 'Loading users...' : `${users.length} user(s) found`}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="px-5 py-10 text-sm text-app-text-muted">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-app-border text-sm">
              <thead className="bg-slate-50 text-left text-app-text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-center font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-5 py-4 font-medium text-app-text">
                      {user.fullName}
                      {user.isPrimary ? (
                        <span className="ml-2 rounded-full bg-app-primary-soft px-2 py-0.5 text-xs font-medium text-app-primary">
                          Super Admin
                        </span>
                      ) : null}
                    </td>
                    <td className="px-5 py-4 text-app-text-muted">{user.email}</td>
                    <td className="px-5 py-4 capitalize">{user.role}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          user.isActive
                            ? 'bg-app-primary-soft text-app-primary'
                            : 'bg-app-danger-soft text-red-700'
                        }`}
                      >
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditForm(user)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-app-primary hover:text-app-primary"
                          aria-label={`Edit ${user.fullName}`}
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
                        {!user.isPrimary && user.isActive ? (
                          <button
                            type="button"
                            onClick={() => handleDeactivate(user)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-red-400 hover:text-red-600"
                            aria-label={`Deactivate ${user.fullName}`}
                            title="Deactivate"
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
                        ) : null}
                        {!user.isActive ? (
                          <button
                            type="button"
                            onClick={() => handleReactivate(user)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-app-border text-app-text transition hover:border-app-primary hover:text-app-primary"
                            aria-label={`Reactivate ${user.fullName}`}
                            title="Reactivate"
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
                              <path d="M3 12a9 9 0 1 1 2.64 6.36" />
                              <path d="M3 21v-6h6" />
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

      {form ? (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-2xl rounded-2xl border border-app-border bg-app-surface p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-app-text">
              {form.mode === 'create' ? 'Add User' : 'Edit User'}
            </h3>

            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="fullName">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(event) => setForm({ ...form, fullName: event.target.value })}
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
                    required
                    disabled={form.mode === 'edit'}
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    className="w-full rounded-xl border border-app-border px-4 py-3 text-sm outline-none transition focus:border-app-primary disabled:bg-app-bg disabled:text-app-text-muted"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="password">
                    {form.mode === 'create' ? 'Password' : 'New Password (optional)'}
                  </label>
                  <input
                    id="password"
                    type="password"
                    required={form.mode === 'create'}
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    placeholder={form.mode === 'edit' ? 'Leave blank to keep current password' : '••••••••'}
                    className="w-full rounded-xl border border-app-border px-4 py-3 text-sm outline-none transition focus:border-app-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="role">
                    Role
                  </label>
                  <select
                    id="role"
                    value={form.role}
                    onChange={(event) => setForm({ ...form, role: event.target.value as CompanyRole })}
                    className="w-full rounded-xl border border-app-border px-4 py-3 text-sm capitalize outline-none transition focus:border-app-primary"
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role} className="capitalize">
                        {role}
                      </option>
                    ))}
                  </select>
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
