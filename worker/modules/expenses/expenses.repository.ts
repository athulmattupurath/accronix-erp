import { and, desc, eq } from 'drizzle-orm';

import { expenses } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function listExpensesByCompany(db: DbClient, companyId: string) {
  return db
    .select()
    .from(expenses)
    .where(eq(expenses.companyId, companyId))
    .orderBy(desc(expenses.date), desc(expenses.createdAt));
}

export async function findExpense(db: DbClient, companyId: string, expenseId: string) {
  const rows = await db
    .select()
    .from(expenses)
    .where(and(eq(expenses.companyId, companyId), eq(expenses.id, expenseId)));

  return rows[0] ?? null;
}

export async function findExpenseByDayBookEntryId(db: DbClient, companyId: string, dayBookEntryId: string) {
  const rows = await db
    .select()
    .from(expenses)
    .where(and(eq(expenses.companyId, companyId), eq(expenses.dayBookEntryId, dayBookEntryId)));

  return rows[0] ?? null;
}

export async function insertExpense(db: DbClient, values: typeof expenses.$inferInsert) {
  await db.insert(expenses).values(values);
}

export async function updateExpenseFields(
  db: DbClient,
  companyId: string,
  expenseId: string,
  values: Partial<typeof expenses.$inferInsert>,
) {
  await db
    .update(expenses)
    .set(values)
    .where(and(eq(expenses.companyId, companyId), eq(expenses.id, expenseId)));
}

export async function deleteExpense(db: DbClient, companyId: string, expenseId: string) {
  await db.delete(expenses).where(and(eq(expenses.companyId, companyId), eq(expenses.id, expenseId)));
}
