import { and, eq } from 'drizzle-orm';

import { products } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function listProductsByCompany(db: DbClient, companyId: string) {
  return db.query.products.findMany({
    where: eq(products.companyId, companyId),
    orderBy: (table, { asc }) => asc(table.name),
  });
}

export async function findProduct(db: DbClient, companyId: string, productId: string) {
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.companyId, companyId), eq(products.id, productId)));

  return rows[0] ?? null;
}

export async function insertProduct(db: DbClient, values: typeof products.$inferInsert) {
  await db.insert(products).values(values);
}

export async function updateProductFields(
  db: DbClient,
  companyId: string,
  productId: string,
  values: Partial<typeof products.$inferInsert>,
) {
  await db
    .update(products)
    .set(values)
    .where(and(eq(products.companyId, companyId), eq(products.id, productId)));
}

export async function deleteProduct(db: DbClient, companyId: string, productId: string) {
  await db
    .delete(products)
    .where(and(eq(products.companyId, companyId), eq(products.id, productId)));
}
