import { apiRequest } from '../../lib/api';

export interface ProductCategory {
  id: string;
  name: string;
  createdAt: string;
}

export interface CreateProductCategoryPayload {
  name: string;
}

export interface UpdateProductCategoryPayload {
  name?: string;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export async function listProductCategories() {
  return apiRequest<ApiResponse<ProductCategory[]>>('/api/product-categories', { method: 'GET' });
}

export async function createProductCategory(payload: CreateProductCategoryPayload) {
  return apiRequest<ApiResponse<ProductCategory>>('/api/product-categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateProductCategory(categoryId: string, payload: UpdateProductCategoryPayload) {
  return apiRequest<ApiResponse<ProductCategory>>(
    `/api/product-categories/${encodeURIComponent(categoryId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteProductCategory(categoryId: string) {
  return apiRequest<void>(`/api/product-categories/${encodeURIComponent(categoryId)}`, {
    method: 'DELETE',
  });
}
