import { and, eq } from 'drizzle-orm';

import { incomeParticulars } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function listIncomeParticularsByCompany(db: DbClient, companyId: string) {
  return db.query.incomeParticulars.findMany({
    where: eq(incomeParticulars.companyId, companyId),
    orderBy: (table, { asc }) => asc(table.name),
  });
}

export async function findIncomeParticular(db: DbClient, companyId: string, particularId: string) {
  const rows = await db
    .select()
    .from(incomeParticulars)
    .where(and(eq(incomeParticulars.companyId, companyId), eq(incomeParticulars.id, particularId)));

  return rows[0] ?? null;
}

export async function findIncomeParticularByName(db: DbClient, companyId: string, name: string) {
  const rows = await db
    .select()
    .from(incomeParticulars)
    .where(and(eq(incomeParticulars.companyId, companyId), eq(incomeParticulars.name, name)));

  return rows[0] ?? null;
}

export async function insertIncomeParticular(db: DbClient, values: typeof incomeParticulars.$inferInsert) {
  await db.insert(incomeParticulars).values(values);
}

export async function updateIncomeParticularFields(
  db: DbClient,
  companyId: string,
  particularId: string,
  values: Partial<typeof incomeParticulars.$inferInsert>,
) {
  await db
    .update(incomeParticulars)
    .set(values)
    .where(and(eq(incomeParticulars.companyId, companyId), eq(incomeParticulars.id, particularId)));
}

export async function deleteIncomeParticular(db: DbClient, companyId: string, particularId: string) {
  await db
    .delete(incomeParticulars)
    .where(and(eq(incomeParticulars.companyId, companyId), eq(incomeParticulars.id, particularId)));
}
