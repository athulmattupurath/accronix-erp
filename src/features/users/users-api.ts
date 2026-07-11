import { apiRequest } from '../../lib/api';

export type CompanyRole = 'super_admin' | 'admin' | 'manager' | 'staff';

export interface CompanyUser {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  role: CompanyRole;
  isPrimary: boolean;
  createdAt: string;
}

export interface CreateCompanyUserPayload {
  fullName: string;
  email: string;
  password: string;
  role: CompanyRole;
}

export interface UpdateCompanyUserPayload {
  fullName?: string;
  role?: CompanyRole;
  password?: string;
  isActive?: boolean;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export async function listCompanyUsers() {
  return apiRequest<ApiResponse<CompanyUser[]>>('/api/users', { method: 'GET' });
}

export async function createCompanyUser(payload: CreateCompanyUserPayload) {
  return apiRequest<ApiResponse<CompanyUser>>('/api/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateCompanyUser(userId: string, payload: UpdateCompanyUserPayload) {
  return apiRequest<ApiResponse<CompanyUser>>(`/api/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deactivateCompanyUser(userId: string) {
  return apiRequest<ApiResponse<CompanyUser>>(`/api/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}

export async function reactivateCompanyUser(userId: string) {
  return updateCompanyUser(userId, { isActive: true });
}
