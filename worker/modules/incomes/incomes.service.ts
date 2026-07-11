import { generateId } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  createDayBookEntry,
  deleteDayBookEntryById,
  updateDayBookEntryById,
} from '../day-book/day-book.repository.js';
import { findIncomeParticular } from '../income-particulars/income-particulars.repository.js';
import {
  deleteIncome as deleteIncomeRow,
  findIncome,
  insertIncome,
  listIncomesByCompany,
  updateIncomeFields,
} from './incomes.repository.js';
import type { CreateIncomePayload, IncomeResponse, UpdateIncomePayload } from './incomes.types.js';

interface Actor {
  userId: string;
  companyId: string;
}

function isValidDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function normalizeAmount(value: string) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  return parsed.toFixed(2);
}

function normalizeText(value?: string | null) {
  const trimmed = value?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
}

function toIncomeResponse(row: Awaited<ReturnType<typeof findIncome>>): IncomeResponse {
  if (!row) {
    throw new Error('Income not found');
  }

  return {
    id: row.id,
    date: row.date,
    particularId: row.particularId,
    particular: row.particular,
    amount: row.amount,
    notes: row.notes,
    createdAt: row.createdAt,
  };
}

export async function getIncomes(env: WorkerEnv, actor: Actor) {
  const db = getDb(env);
  const rows = await listIncomesByCompany(db, actor.companyId);
  return rows.map((row) => toIncomeResponse(row));
}

export async function createIncome(env: WorkerEnv, actor: Actor, input: CreateIncomePayload) {
  if (!isValidDate(input.date)) {
    throw new Error('Date must be in YYYY-MM-DD format');
  }

  const amount = normalizeAmount(input.amount);

  if (!amount) {
    throw new Error('Amount must be greater than zero');
  }

  const db = getDb(env);

  const particularRow = input.particularId
    ? await findIncomeParticular(db, actor.companyId, input.particularId)
    : null;

  if (!particularRow) {
    throw new Error('A valid particular is required');
  }

  const notes = normalizeText(input.notes);
  const now = new Date().toISOString();
  const dayBookEntryId = generateId();
  const incomeId = generateId();

  await createDayBookEntry(db, {
    id: dayBookEntryId,
    companyId: actor.companyId,
    createdByUserId: actor.userId,
    entryDate: input.date,
    referenceNo: null,
    voucherType: 'Receipt',
    accountHead: particularRow.name,
    paymentMode: 'Cash',
    amount,
    description: particularRow.name,
    notes,
    createdAt: now,
    updatedAt: now,
  });

  await insertIncome(db, {
    id: incomeId,
    companyId: actor.companyId,
    createdByUserId: actor.userId,
    dayBookEntryId,
    particularId: particularRow.id,
    date: input.date,
    particular: particularRow.name,
    amount,
    notes,
    createdAt: now,
    updatedAt: now,
  });

  const created = await findIncome(db, actor.companyId, incomeId);
  return toIncomeResponse(created);
}

export async function updateIncome(env: WorkerEnv, actor: Actor, incomeId: string, input: UpdateIncomePayload) {
  const db = getDb(env);
  const existing = await findIncome(db, actor.companyId, incomeId);

  if (!existing) {
    throw new Error('Income not found');
  }

  const updates: Record<string, unknown> = {};
  const dayBookUpdates: Record<string, unknown> = {};

  if (input.date !== undefined) {
    if (!isValidDate(input.date)) {
      throw new Error('Date must be in YYYY-MM-DD format');
    }

    updates.date = input.date;
    dayBookUpdates.entryDate = input.date;
  }

  if (input.particularId !== undefined) {
    const particularRow = await findIncomeParticular(db, actor.companyId, input.particularId);

    if (!particularRow) {
      throw new Error('A valid particular is required');
    }

    updates.particularId = particularRow.id;
    updates.particular = particularRow.name;
    dayBookUpdates.accountHead = particularRow.name;
    dayBookUpdates.description = particularRow.name;
  }

  if (input.amount !== undefined) {
    const amount = normalizeAmount(input.amount);

    if (!amount) {
      throw new Error('Amount must be greater than zero');
    }

    updates.amount = amount;
    dayBookUpdates.amount = amount;
  }

  if (input.notes !== undefined) {
    const notes = normalizeText(input.notes);
    updates.notes = notes;
    dayBookUpdates.notes = notes;
  }

  if (Object.keys(updates).length > 0) {
    const now = new Date().toISOString();
    updates.updatedAt = now;
    dayBookUpdates.updatedAt = now;
    await updateIncomeFields(db, actor.companyId, incomeId, updates);
    await updateDayBookEntryById(db, actor.companyId, existing.dayBookEntryId, dayBookUpdates);
  }

  const updated = await findIncome(db, actor.companyId, incomeId);
  return toIncomeResponse(updated);
}

export async function deleteIncome(env: WorkerEnv, actor: Actor, incomeId: string) {
  const db = getDb(env);
  const existing = await findIncome(db, actor.companyId, incomeId);

  if (!existing) {
    throw new Error('Income not found');
  }

  await deleteIncomeRow(db, actor.companyId, incomeId);
  await deleteDayBookEntryById(db, actor.companyId, existing.dayBookEntryId);
}
