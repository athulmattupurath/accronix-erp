import { sql } from 'drizzle-orm';
import { index, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { companies, users } from './auth.js';
import { dayBookEntries } from './day-book.js';
import { expenseParticulars } from './expense-particulars.js';

const timestampColumn = (name: string) =>
  text(name, { mode: 'text' }).notNull().default(sql`CURRENT_TIMESTAMP`);

export const expenses = sqliteTable(
  'expenses',
  {
    id: text({ length: 36 }).primaryKey(),
    companyId: text('company_id', { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    createdByUserId: text('created_by_user_id', { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    dayBookEntryId: text('day_book_entry_id', { length: 36 })
      .notNull()
      .references(() => dayBookEntries.id, { onDelete: 'cascade' }),
    particularId: text('particular_id', { length: 36 })
      .notNull()
      .references(() => expenseParticulars.id, { onDelete: 'restrict' }),
    date: text('date').notNull(),
    particular: text({ length: 255 }).notNull(),
    amount: text({ length: 32 }).notNull(),
    notes: text(),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [
    index('expenses_company_id_idx').on(table.companyId),
    index('expenses_date_idx').on(table.date),
    index('expenses_day_book_entry_id_idx').on(table.dayBookEntryId),
    index('expenses_particular_id_idx').on(table.particularId),
  ],
);

export type Expense = typeof expenses.$inferSelect;
export type NewExpense = typeof expenses.$inferInsert;
