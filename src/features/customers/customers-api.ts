import { apiRequest } from '../../lib/api';

export interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  gstin: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateCustomerPayload {
  name: string;
  email?: string;
  phone?: string;
  gstin?: string;
  address?: string;
}

export interface UpdateCustomerPayload {
  name?: string;
  email?: string;
  phone?: string;
  gstin?: string;
  address?: string;
  isActive?: boolean;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export async function listCustomers() {
  return apiRequest<ApiResponse<Customer[]>>('/api/customers', { method: 'GET' });
}

export async function createCustomer(payload: CreateCustomerPayload) {
  return apiRequest<ApiResponse<Customer>>('/api/customers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateCustomer(customerId: string, payload: UpdateCustomerPayload) {
  return apiRequest<ApiResponse<Customer>>(`/api/customers/${encodeURIComponent(customerId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteCustomer(customerId: string) {
  return apiRequest<void>(`/api/customers/${encodeURIComponent(customerId)}`, {
    method: 'DELETE',
  });
}
