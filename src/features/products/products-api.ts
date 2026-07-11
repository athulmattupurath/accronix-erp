import { apiRequest } from '../../lib/api';

export interface Product {
  id: string;
  name: string;
  category: string | null;
  barcode: string | null;
  sku: string | null;
  unit: string | null;
  price: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateProductPayload {
  name: string;
  category?: string;
  barcode?: string;
  sku?: string;
  unit?: string;
  price?: string;
}

export interface UpdateProductPayload {
  name?: string;
  category?: string;
  barcode?: string;
  sku?: string;
  unit?: string;
  price?: string;
  isActive?: boolean;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export async function listProducts() {
  return apiRequest<ApiResponse<Product[]>>('/api/products', { method: 'GET' });
}

export async function createProduct(payload: CreateProductPayload) {
  return apiRequest<ApiResponse<Product>>('/api/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateProduct(productId: string, payload: UpdateProductPayload) {
  return apiRequest<ApiResponse<Product>>(`/api/products/${encodeURIComponent(productId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteProduct(productId: string) {
  return apiRequest<void>(`/api/products/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
}
