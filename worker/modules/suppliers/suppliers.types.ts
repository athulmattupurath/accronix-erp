export interface SupplierResponse {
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
