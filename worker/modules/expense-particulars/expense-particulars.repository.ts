import { and, eq } from 'drizzle-orm';

import { expenseParticulars } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function listExpenseParticularsByCompany(db: DbClient, companyId: string) {
  return db.query.expenseParticulars.findMany({
    where: eq(expenseParticulars.companyId, companyId),
    orderBy: (table, { asc }) => asc(table.name),
  });
}

export async function findExpenseParticular(db: DbClient, companyId: string, particularId: string) {
  const rows = await db
    .select()
    .from(expenseParticulars)
    .where(and(eq(expenseParticulars.companyId, companyId), eq(expenseParticulars.id, particularId)));

  return rows[0] ?? null;
}

export async function findExpenseParticularByName(db: DbClient, companyId: string, name: string) {
  const rows = await db
    .select()
    .from(expenseParticulars)
    .where(and(eq(expenseParticulars.companyId, companyId), eq(expenseParticulars.name, name)));

  return rows[0] ?? null;
}

export async function insertExpenseParticular(db: DbClient, values: typeof expenseParticulars.$inferInsert) {
  await db.insert(expenseParticulars).values(values);
}

export async function updateExpenseParticularFields(
  db: DbClient,
  companyId: string,
  particularId: string,
  values: Partial<typeof expenseParticulars.$inferInsert>,
) {
  await db
    .update(expenseParticulars)
    .set(values)
    .where(and(eq(expenseParticulars.companyId, companyId), eq(expenseParticulars.id, particularId)));
}

export async function deleteExpenseParticular(db: DbClient, companyId: string, particularId: string) {
  await db
    .delete(expenseParticulars)
    .where(and(eq(expenseParticulars.companyId, companyId), eq(expenseParticulars.id, particularId)));
}
