import { generateId } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  deleteExpenseParticular as deleteExpenseParticularRow,
  findExpenseParticular,
  insertExpenseParticular,
  listExpenseParticularsByCompany,
  updateExpenseParticularFields,
} from './expense-particulars.repository.js';
import type {
  CreateExpenseParticularPayload,
  ExpenseParticularResponse,
  UpdateExpenseParticularPayload,
} from './expense-particulars.types.js';

interface Actor {
  companyId: string;
}

function toResponse(row: Awaited<ReturnType<typeof findExpenseParticular>>): ExpenseParticularResponse {
  if (!row) {
    throw new Error('Expense particular not found');
  }

  return {
    id: row.id,
    name: row.name,
    createdAt: row.createdAt,
  };
}

export async function getExpenseParticulars(env: WorkerEnv, actor: Actor) {
  const db = getDb(env);
  const rows = await listExpenseParticularsByCompany(db, actor.companyId);
  return rows.map((row) => toResponse(row));
}

export async function createExpenseParticular(
  env: WorkerEnv,
  actor: Actor,
  input: CreateExpenseParticularPayload,
) {
  const name = input.name?.trim();

  if (!name) {
    throw new Error('Name is required');
  }

  const db = getDb(env);
  const now = new Date().toISOString();
  const id = generateId();

  await insertExpenseParticular(db, {
    id,
    companyId: actor.companyId,
    name,
    createdAt: now,
    updatedAt: now,
  });

  const created = await findExpenseParticular(db, actor.companyId, id);
  return toResponse(created);
}

export async function updateExpenseParticular(
  env: WorkerEnv,
  actor: Actor,
  particularId: string,
  input: UpdateExpenseParticularPayload,
) {
  const db = getDb(env);
  const existing = await findExpenseParticular(db, actor.companyId, particularId);

  if (!existing) {
    throw new Error('Expense particular not found');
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
    await updateExpenseParticularFields(db, actor.companyId, particularId, updates);
  }

  const updated = await findExpenseParticular(db, actor.companyId, particularId);
  return toResponse(updated);
}

export async function deleteExpenseParticular(env: WorkerEnv, actor: Actor, particularId: string) {
  const db = getDb(env);
  const existing = await findExpenseParticular(db, actor.companyId, particularId);

  if (!existing) {
    throw new Error('Expense particular not found');
  }

  try {
    await deleteExpenseParticularRow(db, actor.companyId, particularId);
  } catch {
    throw new Error('Cannot delete a particular that is used by existing expenses');
  }
}
