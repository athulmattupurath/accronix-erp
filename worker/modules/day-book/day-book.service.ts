import { generateId } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  findExpenseParticularByName,
  insertExpenseParticular,
} from '../expense-particulars/expense-particulars.repository.js';
import { insertExpense } from '../expenses/expenses.repository.js';
import {
  findIncomeParticularByName,
  insertIncomeParticular,
} from '../income-particulars/income-particulars.repository.js';
import { insertIncome } from '../incomes/incomes.repository.js';
import {
  createDayBookEntry,
  deleteDayBookEntriesByCompanyAndDate,
  listDayBookEntriesByCompany,
} from './day-book.repository.js';
import type { DayBookEntryPayload, DayBookEntryResponse } from './day-book.types.js';

async function syncExpenseOrIncomeFromDayBookEntry(
  db: ReturnType<typeof getDb>,
  actor: Pick<DayBookActor, 'companyId' | 'userId'>,
  entry: {
    id: string;
    entryDate: string;
    voucherType: DayBookEntryPayload['voucherType'];
    accountHead: string;
    amount: string;
    notes: string | null;
  },
) {
  if (entry.voucherType !== 'Payment' && entry.voucherType !== 'Receipt') {
    return;
  }

  const now = new Date().toISOString();

  if (entry.voucherType === 'Payment') {
    let particular = await findExpenseParticularByName(db, actor.companyId, entry.accountHead);

    if (!particular) {
      const particularId = generateId();
      await insertExpenseParticular(db, {
        id: particularId,
        companyId: actor.companyId,
        name: entry.accountHead,
        createdAt: now,
        updatedAt: now,
      });
      particular = await findExpenseParticularByName(db, actor.companyId, entry.accountHead);
    }

    if (!particular) {
      return;
    }

    await insertExpense(db, {
      id: generateId(),
      companyId: actor.companyId,
      createdByUserId: actor.userId,
      dayBookEntryId: entry.id,
      particularId: particular.id,
      date: entry.entryDate,
      particular: particular.name,
      amount: entry.amount,
      notes: entry.notes,
      createdAt: now,
      updatedAt: now,
    });

    return;
  }

  let particular = await findIncomeParticularByName(db, actor.companyId, entry.accountHead);

  if (!particular) {
    const particularId = generateId();
    await insertIncomeParticular(db, {
      id: particularId,
      companyId: actor.companyId,
      name: entry.accountHead,
      createdAt: now,
      updatedAt: now,
    });
    particular = await findIncomeParticularByName(db, actor.companyId, entry.accountHead);
  }

  if (!particular) {
    return;
  }

  await insertIncome(db, {
    id: generateId(),
    companyId: actor.companyId,
    createdByUserId: actor.userId,
    dayBookEntryId: entry.id,
    particularId: particular.id,
    date: entry.entryDate,
    particular: particular.name,
    amount: entry.amount,
    notes: entry.notes,
    createdAt: now,
    updatedAt: now,
  });
}

interface DayBookActor {
  userId: string;
  userFullName: string;
  companyId: string;
}

function normalizeText(value?: string | null) {
  const trimmed = value?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeAmount(value: string) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  return parsed.toFixed(2);
}

function isValidDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function toEntryResponse(
  row: Awaited<ReturnType<typeof listDayBookEntriesByCompany>>[number],
): DayBookEntryResponse {
  return {
    id: row.id,
    entryDate: row.entryDate,
    referenceNo: row.referenceNo,
    voucherType: row.voucherType,
    accountHead: row.accountHead,
    paymentMode: row.paymentMode,
    amount: row.amount,
    description: row.description,
    notes: row.notes,
    createdAt: row.createdAt,
    createdBy: {
      id: row.createdByUserId,
      fullName: row.createdByUserName,
    },
  };
}

export async function createManualDayBookEntry(
  env: WorkerEnv,
  actor: DayBookActor,
  input: DayBookEntryPayload,
) {
  if (!isValidDate(input.entryDate)) {
    throw new Error('Entry date must be in YYYY-MM-DD format');
  }

  const accountHead = input.accountHead.trim();
  const description = input.description.trim();
  const amount = normalizeAmount(input.amount);

  if (!accountHead) {
    throw new Error('Account head is required');
  }

  if (!description) {
    throw new Error('Description is required');
  }

  if (!amount) {
    throw new Error('Amount must be greater than zero');
  }

  const now = new Date().toISOString();
  const db = getDb(env);
  const notes = normalizeText(input.notes);
  const entryId = generateId();

  await createDayBookEntry(db, {
    id: entryId,
    companyId: actor.companyId,
    createdByUserId: actor.userId,
    entryDate: input.entryDate,
    referenceNo: normalizeText(input.referenceNo),
    voucherType: input.voucherType,
    accountHead,
    paymentMode: input.paymentMode,
    amount,
    description,
    notes,
    createdAt: now,
    updatedAt: now,
  });

  await syncExpenseOrIncomeFromDayBookEntry(db, actor, {
    id: entryId,
    entryDate: input.entryDate,
    voucherType: input.voucherType,
    accountHead,
    amount,
    notes,
  });

  const entries = await listDayBookEntriesByCompany(db, actor.companyId);
  const latestEntry = entries[0];

  if (!latestEntry) {
    throw new Error('Day Book entry was saved but could not be reloaded');
  }

  return toEntryResponse(latestEntry);
}

export async function getCompanyDayBookEntries(env: WorkerEnv, actor: Pick<DayBookActor, 'companyId'>) {
  const db = getDb(env);
  const entries = await listDayBookEntriesByCompany(db, actor.companyId);
  return entries.map(toEntryResponse);
}

export async function deleteCompanyDayBookEntriesForDate(
  env: WorkerEnv,
  actor: Pick<DayBookActor, 'companyId'>,
  entryDate: string,
) {
  if (!isValidDate(entryDate)) {
    throw new Error('Entry date must be in YYYY-MM-DD format');
  }

  const db = getDb(env);
  await deleteDayBookEntriesByCompanyAndDate(db, actor.companyId, entryDate);
}

export async function replaceCompanyDayBookEntriesForDate(
  env: WorkerEnv,
  actor: DayBookActor,
  entryDate: string,
  inputs: DayBookEntryPayload[],
) {
  if (!isValidDate(entryDate)) {
    throw new Error('Entry date must be in YYYY-MM-DD format');
  }

  if (inputs.length === 0) {
    throw new Error('At least one Day Book row is required');
  }

  const db = getDb(env);
  const now = new Date().toISOString();

  await deleteDayBookEntriesByCompanyAndDate(db, actor.companyId, entryDate);

  for (const input of inputs) {
    if (input.entryDate !== entryDate) {
      throw new Error('All Day Book rows must use the same entry date');
    }

    const accountHead = input.accountHead.trim();
    const description = input.description.trim();
    const amount = normalizeAmount(input.amount);

    if (!accountHead) {
      throw new Error('Account head is required');
    }

    if (!description) {
      throw new Error('Description is required');
    }

    if (!amount) {
      throw new Error('Amount must be greater than zero');
    }

    const notes = normalizeText(input.notes);
    const entryId = generateId();

    await createDayBookEntry(db, {
      id: entryId,
      companyId: actor.companyId,
      createdByUserId: actor.userId,
      entryDate,
      referenceNo: normalizeText(input.referenceNo),
      voucherType: input.voucherType,
      accountHead,
      paymentMode: input.paymentMode,
      amount,
      description,
      notes,
      createdAt: now,
      updatedAt: now,
    });

    await syncExpenseOrIncomeFromDayBookEntry(db, actor, {
      id: entryId,
      entryDate,
      voucherType: input.voucherType,
      accountHead,
      amount,
      notes,
    });
  }

  const entries = await listDayBookEntriesByCompany(db, actor.companyId);
  return entries.filter((entry) => entry.entryDate === entryDate).map(toEntryResponse);
}
