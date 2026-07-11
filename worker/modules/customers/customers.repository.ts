import { and, eq } from 'drizzle-orm';

import { customers } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function listCustomersByCompany(db: DbClient, companyId: string) {
  return db.query.customers.findMany({
    where: eq(customers.companyId, companyId),
    orderBy: (table, { asc }) => asc(table.name),
  });
}

export async function findCustomer(db: DbClient, companyId: string, customerId: string) {
  const rows = await db
    .select()
    .from(customers)
    .where(and(eq(customers.companyId, companyId), eq(customers.id, customerId)));

  return rows[0] ?? null;
}

export async function insertCustomer(db: DbClient, values: typeof customers.$inferInsert) {
  await db.insert(customers).values(values);
}

export async function updateCustomerFields(
  db: DbClient,
  companyId: string,
  customerId: string,
  values: Partial<typeof customers.$inferInsert>,
) {
  await db
    .update(customers)
    .set(values)
    .where(and(eq(customers.companyId, companyId), eq(customers.id, customerId)));
}

export async function deleteCustomer(db: DbClient, companyId: string, customerId: string) {
  await db
    .delete(customers)
    .where(and(eq(customers.companyId, companyId), eq(customers.id, customerId)));
}
