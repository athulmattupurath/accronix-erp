export type CompanyRole = 'super_admin' | 'admin' | 'manager' | 'staff';

export interface CompanyUserResponse {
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
