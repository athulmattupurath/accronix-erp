import { and, desc, eq } from 'drizzle-orm';

import { incomes } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function listIncomesByCompany(db: DbClient, companyId: string) {
  return db
    .select()
    .from(incomes)
    .where(eq(incomes.companyId, companyId))
    .orderBy(desc(incomes.date), desc(incomes.createdAt));
}

export async function findIncome(db: DbClient, companyId: string, incomeId: string) {
  const rows = await db
    .select()
    .from(incomes)
    .where(and(eq(incomes.companyId, companyId), eq(incomes.id, incomeId)));

  return rows[0] ?? null;
}

export async function findIncomeByDayBookEntryId(db: DbClient, companyId: string, dayBookEntryId: string) {
  const rows = await db
    .select()
    .from(incomes)
    .where(and(eq(incomes.companyId, companyId), eq(incomes.dayBookEntryId, dayBookEntryId)));

  return rows[0] ?? null;
}

export async function insertIncome(db: DbClient, values: typeof incomes.$inferInsert) {
  await db.insert(incomes).values(values);
}

export async function updateIncomeFields(
  db: DbClient,
  companyId: string,
  incomeId: string,
  values: Partial<typeof incomes.$inferInsert>,
) {
  await db
    .update(incomes)
    .set(values)
    .where(and(eq(incomes.companyId, companyId), eq(incomes.id, incomeId)));
}

export async function deleteIncome(db: DbClient, companyId: string, incomeId: string) {
  await db.delete(incomes).where(and(eq(incomes.companyId, companyId), eq(incomes.id, incomeId)));
}
