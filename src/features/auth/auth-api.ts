import { apiRequest } from '../../lib/api';

export interface AuthUser {
  user: {
    id: string;
    fullName: string;
    email: string;
  };
  company: {
    id: string;
    name: string;
    slug: string;
  } | null;
  membership: {
    role: string;
    isPrimary: boolean;
  } | null;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export async function login(payload: {
  email: string;
  password: string;
}) {
  return apiRequest<ApiResponse<AuthUser>>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function logout() {
  return apiRequest<{ ok: boolean }>('/api/auth/logout', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function getCurrentUser() {
  return apiRequest<ApiResponse<AuthUser>>('/api/auth/me', {
    method: 'GET',
  });
}
