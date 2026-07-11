import { and, desc, eq } from 'drizzle-orm';

import { dayBookEntries, users } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function createDayBookEntry(
  db: DbClient,
  values: typeof dayBookEntries.$inferInsert,
) {
  await db.insert(dayBookEntries).values(values);
}

export async function listDayBookEntriesByCompany(db: DbClient, companyId: string) {
  return db
    .select({
      id: dayBookEntries.id,
      entryDate: dayBookEntries.entryDate,
      referenceNo: dayBookEntries.referenceNo,
      voucherType: dayBookEntries.voucherType,
      accountHead: dayBookEntries.accountHead,
      paymentMode: dayBookEntries.paymentMode,
      amount: dayBookEntries.amount,
      description: dayBookEntries.description,
      notes: dayBookEntries.notes,
      createdAt: dayBookEntries.createdAt,
      createdByUserId: users.id,
      createdByUserName: users.fullName,
    })
    .from(dayBookEntries)
    .innerJoin(users, eq(dayBookEntries.createdByUserId, users.id))
    .where(eq(dayBookEntries.companyId, companyId))
    .orderBy(desc(dayBookEntries.entryDate), desc(dayBookEntries.createdAt));
}

export async function deleteDayBookEntriesByCompanyAndDate(
  db: DbClient,
  companyId: string,
  entryDate: string,
) {
  await db
    .delete(dayBookEntries)
    .where(and(eq(dayBookEntries.companyId, companyId), eq(dayBookEntries.entryDate, entryDate)));
}

export async function findDayBookEntryById(db: DbClient, companyId: string, entryId: string) {
  const rows = await db
    .select()
    .from(dayBookEntries)
    .where(and(eq(dayBookEntries.companyId, companyId), eq(dayBookEntries.id, entryId)));

  return rows[0] ?? null;
}

export async function updateDayBookEntryById(
  db: DbClient,
  companyId: string,
  entryId: string,
  values: Partial<typeof dayBookEntries.$inferInsert>,
) {
  await db
    .update(dayBookEntries)
    .set(values)
    .where(and(eq(dayBookEntries.companyId, companyId), eq(dayBookEntries.id, entryId)));
}

export async function deleteDayBookEntryById(db: DbClient, companyId: string, entryId: string) {
  await db
    .delete(dayBookEntries)
    .where(and(eq(dayBookEntries.companyId, companyId), eq(dayBookEntries.id, entryId)));
}
