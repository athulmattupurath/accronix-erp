export interface ProductCategoryResponse {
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
