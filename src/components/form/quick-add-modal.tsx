import { useState, type FormEvent } from 'react';

interface QuickAddModalProps {
  title: string;
  label: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: (name: string) => void;
  onClose: () => void;
}

export function QuickAddModal({ title, label, isSubmitting, errorMessage, onSubmit, onClose }: QuickAddModalProps) {
  const [name, setName] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    onSubmit(name.trim());
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-app-border bg-app-surface p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-app-text">{title}</h3>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-app-text" htmlFor="quick-add-name">
              {label}
            </label>
            <input
              id="quick-add-name"
              type="text"
              autoFocus
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-xl border border-app-border px-4 py-3 text-sm outline-none transition focus:border-app-primary"
            />
          </div>

          {errorMessage ? (
            <div className="rounded-xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{errorMessage}</div>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-app-border px-4 py-2 text-sm font-medium text-app-text"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-app-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
