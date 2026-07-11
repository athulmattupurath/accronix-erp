import { generateId } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  deleteIncomeParticular as deleteIncomeParticularRow,
  findIncomeParticular,
  insertIncomeParticular,
  listIncomeParticularsByCompany,
  updateIncomeParticularFields,
} from './income-particulars.repository.js';
import type {
  CreateIncomeParticularPayload,
  IncomeParticularResponse,
  UpdateIncomeParticularPayload,
} from './income-particulars.types.js';

interface Actor {
  companyId: string;
}

function toResponse(row: Awaited<ReturnType<typeof findIncomeParticular>>): IncomeParticularResponse {
  if (!row) {
    throw new Error('Income particular not found');
  }

  return {
    id: row.id,
    name: row.name,
    createdAt: row.createdAt,
  };
}

export async function getIncomeParticulars(env: WorkerEnv, actor: Actor) {
  const db = getDb(env);
  const rows = await listIncomeParticularsByCompany(db, actor.companyId);
  return rows.map((row) => toResponse(row));
}

export async function createIncomeParticular(
  env: WorkerEnv,
  actor: Actor,
  input: CreateIncomeParticularPayload,
) {
  const name = input.name?.trim();

  if (!name) {
    throw new Error('Name is required');
  }

  const db = getDb(env);
  const now = new Date().toISOString();
  const id = generateId();

  await insertIncomeParticular(db, {
    id,
    companyId: actor.companyId,
    name,
    createdAt: now,
    updatedAt: now,
  });

  const created = await findIncomeParticular(db, actor.companyId, id);
  return toResponse(created);
}

export async function updateIncomeParticular(
  env: WorkerEnv,
  actor: Actor,
  particularId: string,
  input: UpdateIncomeParticularPayload,
) {
  const db = getDb(env);
  const existing = await findIncomeParticular(db, actor.companyId, particularId);

  if (!existing) {
    throw new Error('Income particular not found');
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
    await updateIncomeParticularFields(db, actor.companyId, particularId, updates);
  }

  const updated = await findIncomeParticular(db, actor.companyId, particularId);
  return toResponse(updated);
}

export async function deleteIncomeParticular(env: WorkerEnv, actor: Actor, particularId: string) {
  const db = getDb(env);
  const existing = await findIncomeParticular(db, actor.companyId, particularId);

  if (!existing) {
    throw new Error('Income particular not found');
  }

  try {
    await deleteIncomeParticularRow(db, actor.companyId, particularId);
  } catch {
    throw new Error('Cannot delete a particular that is used by existing incomes');
  }
}
