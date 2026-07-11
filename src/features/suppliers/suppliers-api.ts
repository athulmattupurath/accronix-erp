import { apiRequest } from '../../lib/api';

export interface Supplier {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  gstin: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateSupplierPayload {
  name: string;
  email?: string;
  phone?: string;
  gstin?: string;
  address?: string;
}

export interface UpdateSupplierPayload {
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

export async function listSuppliers() {
  return apiRequest<ApiResponse<Supplier[]>>('/api/suppliers', { method: 'GET' });
}

export async function createSupplier(payload: CreateSupplierPayload) {
  return apiRequest<ApiResponse<Supplier>>('/api/suppliers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateSupplier(supplierId: string, payload: UpdateSupplierPayload) {
  return apiRequest<ApiResponse<Supplier>>(`/api/suppliers/${encodeURIComponent(supplierId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteSupplier(supplierId: string) {
  return apiRequest<void>(`/api/suppliers/${encodeURIComponent(supplierId)}`, {
    method: 'DELETE',
  });
}
