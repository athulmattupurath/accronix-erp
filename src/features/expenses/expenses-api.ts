import { apiRequest } from '../../lib/api';

export interface Expense {
  id: string;
  date: string;
  particularId: string;
  particular: string;
  amount: string;
  notes: string | null;
  createdAt: string;
}

export interface CreateExpensePayload {
  date: string;
  particularId: string;
  amount: string;
  notes?: string;
}

export interface UpdateExpensePayload {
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

export async function listExpenses() {
  return apiRequest<ApiResponse<Expense[]>>('/api/expenses', { method: 'GET' });
}

export async function createExpense(payload: CreateExpensePayload) {
  return apiRequest<ApiResponse<Expense>>('/api/expenses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateExpense(expenseId: string, payload: UpdateExpensePayload) {
  return apiRequest<ApiResponse<Expense>>(`/api/expenses/${encodeURIComponent(expenseId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteExpense(expenseId: string) {
  return apiRequest<void>(`/api/expenses/${encodeURIComponent(expenseId)}`, {
    method: 'DELETE',
  });
}
