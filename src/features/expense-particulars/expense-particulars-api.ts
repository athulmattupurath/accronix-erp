import { apiRequest } from '../../lib/api';

export interface ExpenseParticular {
  id: string;
  name: string;
  createdAt: string;
}

export interface CreateExpenseParticularPayload {
  name: string;
}

export interface UpdateExpenseParticularPayload {
  name?: string;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export async function listExpenseParticulars() {
  return apiRequest<ApiResponse<ExpenseParticular[]>>('/api/expense-particulars', { method: 'GET' });
}

export async function createExpenseParticular(payload: CreateExpenseParticularPayload) {
  return apiRequest<ApiResponse<ExpenseParticular>>('/api/expense-particulars', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateExpenseParticular(particularId: string, payload: UpdateExpenseParticularPayload) {
  return apiRequest<ApiResponse<ExpenseParticular>>(`/api/expense-particulars/${encodeURIComponent(particularId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteExpenseParticular(particularId: string) {
  return apiRequest<void>(`/api/expense-particulars/${encodeURIComponent(particularId)}`, {
    method: 'DELETE',
  });
}
