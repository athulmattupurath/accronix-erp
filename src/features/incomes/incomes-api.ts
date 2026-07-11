import { apiRequest } from '../../lib/api';

export interface Income {
  id: string;
  date: string;
  particularId: string;
  particular: string;
  amount: string;
  notes: string | null;
  createdAt: string;
}

export interface CreateIncomePayload {
  date: string;
  particularId: string;
  amount: string;
  notes?: string;
}

export interface UpdateIncomePayload {
  date?: string;
  particularId?: string;
  amount?: string;
  notes?: string;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export async function listIncomes() {
  return apiRequest<ApiResponse<Income[]>>('/api/incomes', { method: 'GET' });
}

export async function createIncome(payload: CreateIncomePayload) {
  return apiRequest<ApiResponse<Income>>('/api/incomes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateIncome(incomeId: string, payload: UpdateIncomePayload) {
  return apiRequest<ApiResponse<Income>>(`/api/incomes/${encodeURIComponent(incomeId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteIncome(incomeId: string) {
  return apiRequest<void>(`/api/incomes/${encodeURIComponent(incomeId)}`, {
    method: 'DELETE',
  });
}
