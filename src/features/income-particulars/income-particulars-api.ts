import { apiRequest } from '../../lib/api';

export interface IncomeParticular {
  id: string;
  name: string;
  createdAt: string;
}

export interface CreateIncomeParticularPayload {
  name: string;
}

export interface UpdateIncomeParticularPayload {
  name?: string;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export async function listIncomeParticulars() {
  return apiRequest<ApiResponse<IncomeParticular[]>>('/api/income-particulars', { method: 'GET' });
}

export async function createIncomeParticular(payload: CreateIncomeParticularPayload) {
  return apiRequest<ApiResponse<IncomeParticular>>('/api/income-particulars', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateIncomeParticular(particularId: string, payload: UpdateIncomeParticularPayload) {
  return apiRequest<ApiResponse<IncomeParticular>>(`/api/income-particulars/${encodeURIComponent(particularId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteIncomeParticular(particularId: string) {
  return apiRequest<void>(`/api/income-particulars/${encodeURIComponent(particularId)}`, {
    method: 'DELETE',
  });
}
