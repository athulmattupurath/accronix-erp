import { apiRequest } from '../../lib/api';

export interface CompanyDetails {
  id: string;
  name: string;
  slug: string;
  baseCurrency: string;
  timezone: string;
  logoDataUrl: string | null;
}

export interface CompanyDetailsPayload {
  name: string;
  baseCurrency: string;
  timezone: string;
  logoDataUrl?: string | null;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export interface CompanyBranding {
  name: string;
  logoDataUrl: string | null;
}

export async function getCompanyBranding() {
  return apiRequest<ApiResponse<CompanyBranding>>('/api/company/branding', { method: 'GET' });
}

export async function getCompanyDetails() {
  return apiRequest<ApiResponse<CompanyDetails>>('/api/company', { method: 'GET' });
}

export async function updateCompanyDetails(payload: CompanyDetailsPayload) {
  return apiRequest<ApiResponse<CompanyDetails>>('/api/company', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
