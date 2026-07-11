import { generateId } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  deleteCustomer as deleteCustomerRow,
  findCustomer,
  insertCustomer,
  listCustomersByCompany,
  updateCustomerFields,
} from './customers.repository.js';
import type { CreateCustomerPayload, CustomerResponse, UpdateCustomerPayload } from './customers.types.js';

interface Actor {
  companyId: string;
}

function toCustomerResponse(row: Awaited<ReturnType<typeof findCustomer>>): CustomerResponse {
  if (!row) {
    throw new Error('Customer not found');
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

export async function getCustomers(env: WorkerEnv, actor: Actor) {
  const db = getDb(env);
  const rows = await listCustomersByCompany(db, actor.companyId);
  return rows.map((row) => toCustomerResponse(row));
}

export async function createCustomer(env: WorkerEnv, actor: Actor, input: CreateCustomerPayload) {
  const name = input.name?.trim();

  if (!name) {
    throw new Error('Customer name is required');
  }

  const db = getDb(env);
  const now = new Date().toISOString();
  const id = generateId();

  await insertCustomer(db, {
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

  const created = await findCustomer(db, actor.companyId, id);
  return toCustomerResponse(created);
}

export async function updateCustomer(
  env: WorkerEnv,
  actor: Actor,
  customerId: string,
  input: UpdateCustomerPayload,
) {
  const db = getDb(env);
  const existing = await findCustomer(db, actor.companyId, customerId);

  if (!existing) {
    throw new Error('Customer not found');
  }

  const updates: Record<string, unknown> = {};

  if (input.name !== undefined) {
    const name = input.name.trim();

    if (!name) {
      throw new Error('Customer name is required');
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
    await updateCustomerFields(db, actor.companyId, customerId, updates);
  }

  const updated = await findCustomer(db, actor.companyId, customerId);
  return toCustomerResponse(updated);
}

export async function deleteCustomer(env: WorkerEnv, actor: Actor, customerId: string) {
  const db = getDb(env);
  const existing = await findCustomer(db, actor.companyId, customerId);

  if (!existing) {
    throw new Error('Customer not found');
  }

  await deleteCustomerRow(db, actor.companyId, customerId);
}
