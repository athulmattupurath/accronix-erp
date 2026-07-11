import { generateId } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  deleteSupplier as deleteSupplierRow,
  findSupplier,
  insertSupplier,
  listSuppliersByCompany,
  updateSupplierFields,
} from './suppliers.repository.js';
import type { CreateSupplierPayload, SupplierResponse, UpdateSupplierPayload } from './suppliers.types.js';

interface Actor {
  companyId: string;
}

function toSupplierResponse(row: Awaited<ReturnType<typeof findSupplier>>): SupplierResponse {
  if (!row) {
    throw new Error('Supplier not found');
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    gstin: row.gstin,
    address: row.address,
    isActive: row.isActive,
    createdAt: row.createdAt,
  };
}

export async function getSuppliers(env: WorkerEnv, actor: Actor) {
  const db = getDb(env);
  const rows = await listSuppliersByCompany(db, actor.companyId);
  return rows.map((row) => toSupplierResponse(row));
}

export async function createSupplier(env: WorkerEnv, actor: Actor, input: CreateSupplierPayload) {
  const name = input.name?.trim();

  if (!name) {
    throw new Error('Supplier name is required');
  }

  const db = getDb(env);
  const now = new Date().toISOString();
  const id = generateId();

  await insertSupplier(db, {
    id,
    companyId: actor.companyId,
    name,
    email: input.email?.trim() || null,
    phone: input.phone?.trim() || null,
    gstin: input.gstin?.trim() || null,
    address: input.address?.trim() || null,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  const created = await findSupplier(db, actor.companyId, id);
  return toSupplierResponse(created);
}

export async function updateSupplier(
  env: WorkerEnv,
  actor: Actor,
  supplierId: string,
  input: UpdateSupplierPayload,
) {
  const db = getDb(env);
  const existing = await findSupplier(db, actor.companyId, supplierId);

  if (!existing) {
    throw new Error('Supplier not found');
  }

  const updates: Record<string, unknown> = {};

  if (input.name !== undefined) {
    const name = input.name.trim();

    if (!name) {
      throw new Error('Supplier name is required');
    }

    updates.name = name;
  }

  if (input.email !== undefined) updates.email = input.email.trim() || null;
  if (input.phone !== undefined) updates.phone = input.phone.trim() || null;
  if (input.gstin !== undefined) updates.gstin = input.gstin.trim() || null;
  if (input.address !== undefined) updates.address = input.address.trim() || null;
  if (input.isActive !== undefined) updates.isActive = input.isActive;

  if (Object.keys(updates).length > 0) {
    updates.updatedAt = new Date().toISOString();
    await updateSupplierFields(db, actor.companyId, supplierId, updates);
  }

  const updated = await findSupplier(db, actor.companyId, supplierId);
  return toSupplierResponse(updated);
}

export async function deleteSupplier(env: WorkerEnv, actor: Actor, supplierId: string) {
  const db = getDb(env);
  const existing = await findSupplier(db, actor.companyId, supplierId);

  if (!existing) {
    throw new Error('Supplier not found');
  }

  await deleteSupplierRow(db, actor.companyId, supplierId);
}
