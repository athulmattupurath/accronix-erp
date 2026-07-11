import { generateId } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  deleteProduct as deleteProductRow,
  findProduct,
  insertProduct,
  listProductsByCompany,
  updateProductFields,
} from './products.repository.js';
import type { CreateProductPayload, ProductResponse, UpdateProductPayload } from './products.types.js';

interface Actor {
  companyId: string;
}

function toProductResponse(row: Awaited<ReturnType<typeof findProduct>>): ProductResponse {
  if (!row) {
    throw new Error('Product not found');
  }

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    barcode: row.barcode,
    sku: row.sku,
    unit: row.unit,
    price: row.price,
    isActive: row.isActive,
    createdAt: row.createdAt,
  };
}

export async function getProducts(env: WorkerEnv, actor: Actor) {
  const db = getDb(env);
  const rows = await listProductsByCompany(db, actor.companyId);
  return rows.map((row) => toProductResponse(row));
}

export async function createProduct(env: WorkerEnv, actor: Actor, input: CreateProductPayload) {
  const name = input.name?.trim();

  if (!name) {
    throw new Error('Product name is required');
  }

  const db = getDb(env);
  const now = new Date().toISOString();
  const id = generateId();

  await insertProduct(db, {
    id,
    companyId: actor.companyId,
    name,
    category: input.category?.trim() || null,
    barcode: input.barcode?.trim() || null,
    sku: input.sku?.trim() || null,
    unit: input.unit?.trim() || null,
    price: input.price?.trim() || null,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  const created = await findProduct(db, actor.companyId, id);
  return toProductResponse(created);
}

export async function updateProduct(
  env: WorkerEnv,
  actor: Actor,
  productId: string,
  input: UpdateProductPayload,
) {
  const db = getDb(env);
  const existing = await findProduct(db, actor.companyId, productId);

  if (!existing) {
    throw new Error('Product not found');
  }

  const updates: Record<string, unknown> = {};

  if (input.name !== undefined) {
    const name = input.name.trim();

    if (!name) {
      throw new Error('Product name is required');
    }

    updates.name = name;
  }

  if (input.category !== undefined) updates.category = input.category.trim() || null;
  if (input.barcode !== undefined) updates.barcode = input.barcode.trim() || null;
  if (input.sku !== undefined) updates.sku = input.sku.trim() || null;
  if (input.unit !== undefined) updates.unit = input.unit.trim() || null;
  if (input.price !== undefined) updates.price = input.price.trim() || null;
  if (input.isActive !== undefined) updates.isActive = input.isActive;

  if (Object.keys(updates).length > 0) {
    updates.updatedAt = new Date().toISOString();
    await updateProductFields(db, actor.companyId, productId, updates);
  }

  const updated = await findProduct(db, actor.companyId, productId);
  return toProductResponse(updated);
}

export async function deleteProduct(env: WorkerEnv, actor: Actor, productId: string) {
  const db = getDb(env);
  const existing = await findProduct(db, actor.companyId, productId);

  if (!existing) {
    throw new Error('Product not found');
  }

  await deleteProductRow(db, actor.companyId, productId);
}
