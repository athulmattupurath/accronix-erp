import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { companies } from './auth.js';

const timestampColumn = (name: string) =>
  text(name, { mode: 'text' }).notNull().default(sql`CURRENT_TIMESTAMP`);

export const products = sqliteTable(
  'products',
  {
    id: text({ length: 36 }).primaryKey(),
    companyId: text('company_id', { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    name: text({ length: 160 }).notNull(),
    category: text({ length: 120 }),
    barcode: text({ length: 64 }),
    sku: text({ length: 64 }),
    unit: text({ length: 32 }),
    price: text({ length: 32 }),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [
    index('products_company_id_idx').on(table.companyId),
    index('products_name_idx').on(table.name),
  ],
);

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
