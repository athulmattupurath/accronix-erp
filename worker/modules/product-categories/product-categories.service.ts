import { generateId } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  deleteProductCategory as deleteProductCategoryRow,
  findProductCategory,
  insertProductCategory,
  listProductCategoriesByCompany,
  updateProductCategoryFields,
} from './product-categories.repository.js';
import type {
  CreateProductCategoryPayload,
  ProductCategoryResponse,
  UpdateProductCategoryPayload,
} from './product-categories.types.js';

interface Actor {
  companyId: string;
}

function toResponse(row: Awaited<ReturnType<typeof findProductCategory>>): ProductCategoryResponse {
  if (!row) {
    throw new Error('Category not found');
  }

  return {
    id: row.id,
    name: row.name,
    createdAt: row.createdAt,
  };
}

export async function getProductCategories(env: WorkerEnv, actor: Actor) {
  const db = getDb(env);
  const rows = await listProductCategoriesByCompany(db, actor.companyId);
  return rows.map((row) => toResponse(row));
}

export async function createProductCategory(
  env: WorkerEnv,
  actor: Actor,
  input: CreateProductCategoryPayload,
) {
  const name = input.name?.trim();

  if (!name) {
    throw new Error('Name is required');
  }

  const db = getDb(env);
  const now = new Date().toISOString();
  const id = generateId();

  await insertProductCategory(db, {
    id,
    companyId: actor.companyId,
    name,
    createdAt: now,
    updatedAt: now,
  });

  const created = await findProductCategory(db, actor.companyId, id);
  return toResponse(created);
}

export async function updateProductCategory(
  env: WorkerEnv,
  actor: Actor,
  categoryId: string,
  input: UpdateProductCategoryPayload,
) {
  const db = getDb(env);
  const existing = await findProductCategory(db, actor.companyId, categoryId);

  if (!existing) {
    throw new Error('Category not found');
  }

  const updates: Record<string, unknown> = {};

  if (input.name !== undefined) {
    const name = input.name.trim();

    if (!name) {
      throw new Error('Name is required');
    }

    updates.name = name;
  }

  if (Object.keys(updates).length > 0) {
    updates.updatedAt = new Date().toISOString();
    await updateProductCategoryFields(db, actor.companyId, categoryId, updates);
  }

  const updated = await findProductCategory(db, actor.companyId, categoryId);
  return toResponse(updated);
}

export async function deleteProductCategory(env: WorkerEnv, actor: Actor, categoryId: string) {
  const db = getDb(env);
  const existing = await findProductCategory(db, actor.companyId, categoryId);

  if (!existing) {
    throw new Error('Category not found');
  }

  try {
    await deleteProductCategoryRow(db, actor.companyId, categoryId);
  } catch {
    throw new Error('Cannot delete a category that is used by existing products');
  }
}
