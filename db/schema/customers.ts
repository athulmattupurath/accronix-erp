import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { companies } from './auth.js';

const timestampColumn = (name: string) =>
  text(name, { mode: 'text' }).notNull().default(sql`CURRENT_TIMESTAMP`);

export const customers = sqliteTable(
  'customers',
  {
    id: text({ length: 36 }).primaryKey(),
    companyId: text('company_id', { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    name: text({ length: 160 }).notNull(),
    email: text({ length: 255 }),
    phone: text({ length: 32 }),
    gstin: text({ length: 32 }),
    address: text(),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [
    index('customers_company_id_idx').on(table.companyId),
    index('customers_name_idx').on(table.name),
  ],
);

export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;
