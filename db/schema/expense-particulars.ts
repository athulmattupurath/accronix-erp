import { sql } from 'drizzle-orm';
import { index, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { companies } from './auth.js';

const timestampColumn = (name: string) =>
  text(name, { mode: 'text' }).notNull().default(sql`CURRENT_TIMESTAMP`);

export const expenseParticulars = sqliteTable(
  'expense_particulars',
  {
    id: text({ length: 36 }).primaryKey(),
    companyId: text('company_id', { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    name: text({ length: 160 }).notNull(),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [
    index('expense_particulars_company_id_idx').on(table.companyId),
    index('expense_particulars_name_idx').on(table.name),
  ],
);

export type ExpenseParticular = typeof expenseParticulars.$inferSelect;
export type NewExpenseParticular = typeof expenseParticulars.$inferInsert;
