import { and, eq } from 'drizzle-orm';

import { suppliers } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function listSuppliersByCompany(db: DbClient, companyId: string) {
  return db.query.suppliers.findMany({
    where: eq(suppliers.companyId, companyId),
    orderBy: (table, { asc }) => asc(table.name),
  });
}

export async function findSupplier(db: DbClient, companyId: string, supplierId: string) {
  const rows = await db
    .select()
    .from(suppliers)
    .where(and(eq(suppliers.companyId, companyId), eq(suppliers.id, supplierId)));

  return rows[0] ?? null;
}

export async function insertSupplier(db: DbClient, values: typeof suppliers.$inferInsert) {
  await db.insert(suppliers).values(values);
}

export async function updateSupplierFields(
  db: DbClient,
  companyId: string,
  supplierId: string,
  values: Partial<typeof suppliers.$inferInsert>,
) {
  await db
    .update(suppliers)
    .set(values)
    .where(and(eq(suppliers.companyId, companyId), eq(suppliers.id, supplierId)));
}

export async function deleteSupplier(db: DbClient, companyId: string, supplierId: string) {
  await db
    .delete(suppliers)
    .where(and(eq(suppliers.companyId, companyId), eq(suppliers.id, supplierId)));
}
