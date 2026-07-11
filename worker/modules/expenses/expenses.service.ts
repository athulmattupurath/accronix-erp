import { generateId } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  createDayBookEntry,
  deleteDayBookEntryById,
  updateDayBookEntryById,
} from '../day-book/day-book.repository.js';
import { findExpenseParticular } from '../expense-particulars/expense-particulars.repository.js';
import {
  deleteExpense as deleteExpenseRow,
  findExpense,
  insertExpense,
  listExpensesByCompany,
  updateExpenseFields,
} from './expenses.repository.js';
import type { CreateExpensePayload, ExpenseResponse, UpdateExpensePayload } from './expenses.types.js';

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

function toExpenseResponse(row: Awaited<ReturnType<typeof findExpense>>): ExpenseResponse {
  if (!row) {
    throw new Error('Expense not found');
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

export async function getExpenses(env: WorkerEnv, actor: Actor) {
  const db = getDb(env);
  const rows = await listExpensesByCompany(db, actor.companyId);
  return rows.map((row) => toExpenseResponse(row));
}

export async function createExpense(env: WorkerEnv, actor: Actor, input: CreateExpensePayload) {
  if (!isValidDate(input.date)) {
    throw new Error('Date must be in YYYY-MM-DD format');
  }

  const amount = normalizeAmount(input.amount);

  if (!amount) {
    throw new Error('Amount must be greater than zero');
  }

  const db = getDb(env);

  const particularRow = input.particularId
    ? await findExpenseParticular(db, actor.companyId, input.particularId)
    : null;

  if (!particularRow) {
    throw new Error('A valid particular is required');
  }

  const notes = normalizeText(input.notes);
  const now = new Date().toISOString();
  const dayBookEntryId = generateId();
  const expenseId = generateId();

  await createDayBookEntry(db, {
    id: dayBookEntryId,
    companyId: actor.companyId,
    createdByUserId: actor.userId,
    entryDate: input.date,
    referenceNo: null,
    voucherType: 'Payment',
    accountHead: particularRow.name,
    paymentMode: 'Cash',
    amount,
    description: particularRow.name,
    notes,
    createdAt: now,
    updatedAt: now,
  });

  await insertExpense(db, {
    id: expenseId,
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

  const created = await findExpense(db, actor.companyId, expenseId);
  return toExpenseResponse(created);
}

export async function updateExpense(env: WorkerEnv, actor: Actor, expenseId: string, input: UpdateExpensePayload) {
  const db = getDb(env);
  const existing = await findExpense(db, actor.companyId, expenseId);

  if (!existing) {
    throw new Error('Expense not found');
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
    const particularRow = await findExpenseParticular(db, actor.companyId, input.particularId);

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
    await updateExpenseFields(db, actor.companyId, expenseId, updates);
    await updateDayBookEntryById(db, actor.companyId, existing.dayBookEntryId, dayBookUpdates);
  }

  const updated = await findExpense(db, actor.companyId, expenseId);
  return toExpenseResponse(updated);
}

export async function deleteExpense(env: WorkerEnv, actor: Actor, expenseId: string) {
  const db = getDb(env);
  const existing = await findExpense(db, actor.companyId, expenseId);

  if (!existing) {
    throw new Error('Expense not found');
  }

  await deleteExpenseRow(db, actor.companyId, expenseId);
  await deleteDayBookEntryById(db, actor.companyId, existing.dayBookEntryId);
}
