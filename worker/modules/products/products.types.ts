export interface ProductResponse {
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
