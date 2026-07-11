import { and, eq } from 'drizzle-orm';

import { productCategories } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function listProductCategoriesByCompany(db: DbClient, companyId: string) {
  return db.query.productCategories.findMany({
    where: eq(productCategories.companyId, companyId),
    orderBy: (table, { asc }) => asc(table.name),
  });
}

export async function findProductCategory(db: DbClient, companyId: string, categoryId: string) {
  const rows = await db
    .select()
    .from(productCategories)
    .where(and(eq(productCategories.companyId, companyId), eq(productCategories.id, categoryId)));

  return rows[0] ?? null;
}

export async function insertProductCategory(db: DbClient, values: typeof productCategories.$inferInsert) {
  await db.insert(productCategories).values(values);
}

export async function updateProductCategoryFields(
  db: DbClient,
  companyId: string,
  categoryId: string,
  values: Partial<typeof productCategories.$inferInsert>,
) {
  await db
    .update(productCategories)
    .set(values)
    .where(and(eq(productCategories.companyId, companyId), eq(productCategories.id, categoryId)));
}

export async function deleteProductCategory(db: DbClient, companyId: string, categoryId: string) {
  await db
    .delete(productCategories)
    .where(and(eq(productCategories.companyId, companyId), eq(productCategories.id, categoryId)));
}
