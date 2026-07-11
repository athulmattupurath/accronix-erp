import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import {
  getCompanyDetails,
  updateCompanyDetails,
  type CompanyDetails,
} from '../../features/company/company-api';

function errorMessageOf(error: unknown, fallback: string) {
  return typeof error === 'object' && error !== null && 'error' in error
    ? String((error as { error: unknown }).error)
    : fallback;
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function CompanyPage() {
  const [company, setCompany] = useState<CompanyDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [baseCurrency, setBaseCurrency] = useState('');
  const [timezone, setTimezone] = useState('');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function loadCompany() {
    setIsLoading(true);
    try {
      const response = await getCompanyDetails();
      setCompany(response.data);
      setName(response.data.name);
      setBaseCurrency(response.data.baseCurrency);
      setTimezone(response.data.timezone);
      setLogoDataUrl(response.data.logoDataUrl);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to load company details.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadCompany();
  }, []);

  async function handleLogoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.size > 500_000) {
      setFormError('Logo image must be smaller than 500KB.');
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setLogoDataUrl(dataUrl);
      setFormError(null);
    } catch {
      setFormError('Unable to read the selected image.');
    }
  }

  function handleRemoveLogo() {
    setLogoDataUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const response = await updateCompanyDetails({
        name,
        baseCurrency,
        timezone,
        logoDataUrl,
      });
      setCompany(response.data);
      setSuccessMessage('Company details saved.');
    } catch (error) {
      setFormError(errorMessageOf(error, 'Unable to save company details.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <div className="px-1 py-10 text-sm text-app-text-muted">Loading company details...</div>;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-app-primary">Settings</p>
          <h2 className="mt-2 text-3xl font-semibold">Company</h2>
          <p className="mt-2 max-w-3xl text-sm text-app-text-muted">
            Manage your company&apos;s basic details and logo.
          </p>
        </div>

        <Link
          to="/settings"
          className="inline-flex items-center justify-center rounded-xl border border-app-border bg-app-surface px-4 py-2 text-sm font-medium text-app-text transition hover:border-app-primary hover:text-app-primary"
        >
          Back to Settings
        </Link>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{errorMessage}</div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl space-y-6 rounded-3xl border border-app-border bg-app-surface p-6 shadow-sm"
      >
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-app-border bg-app-bg">
            {logoDataUrl ? (
              <img src={logoDataUrl} alt="Company logo" className="h-full w-full object-contain" />
            ) : (
              <span className="text-xs text-app-text-muted">No logo</span>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex gap-3">
              <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-app-border bg-app-surface px-4 py-2 text-sm font-medium text-app-text transition hover:border-app-primary hover:text-app-primary">
                Upload Logo
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogoChange}
                  className="hidden"
                />
              </label>
              {logoDataUrl ? (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="inline-flex items-center justify-center rounded-xl border border-app-border px-4 py-2 text-sm font-medium text-app-text transition hover:border-app-primary hover:text-app-primary"
                >
                  Remove
                </button>
              ) : null}
            </div>
            <p className="text-xs text-app-text-muted">PNG, JPEG, WEBP, or SVG. Max 500KB.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 sm:col-span-2">
            <span className="text-sm font-medium text-app-text">Company Name</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="w-full rounded-2xl border border-app-border bg-white px-4 py-3 text-sm outline-none transition focus:border-app-primary"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium text-app-text">Base Currency</span>
            <input
              type="text"
              value={baseCurrency}
              onChange={(event) => setBaseCurrency(event.target.value.toUpperCase())}
              maxLength={3}
              required
              className="w-full rounded-2xl border border-app-border bg-white px-4 py-3 text-sm uppercase outline-none transition focus:border-app-primary"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium text-app-text">Timezone</span>
            <input
              type="text"
              value={timezone}
              onChange={(event) => setTimezone(event.target.value)}
              required
              className="w-full rounded-2xl border border-app-border bg-white px-4 py-3 text-sm outline-none transition focus:border-app-primary"
            />
          </label>
          <label className="space-y-2 sm:col-span-2">
            <span className="text-sm font-medium text-app-text">Company Slug</span>
            <input
              type="text"
              value={company?.slug ?? ''}
              disabled
              className="w-full cursor-not-allowed rounded-2xl border border-app-border bg-app-bg px-4 py-3 text-sm text-app-text-muted outline-none"
            />
          </label>
        </div>

        {formError ? (
          <div className="rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{formError}</div>
        ) : null}
        {successMessage ? (
          <div className="rounded-2xl bg-app-success-soft px-4 py-3 text-sm text-emerald-700">
            {successMessage}
          </div>
        ) : null}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-xl bg-app-primary px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </section>
  );
}
