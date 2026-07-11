import { sql } from 'drizzle-orm';
import { index, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { companies, users } from './auth.js';

const timestampColumn = (name: string) =>
  text(name, { mode: 'text' }).notNull().default(sql`CURRENT_TIMESTAMP`);

export const dayBookEntries = sqliteTable(
  'day_book_entries',
  {
    id: text({ length: 36 }).primaryKey(),
    companyId: text('company_id', { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    createdByUserId: text('created_by_user_id', { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    entryDate: text('entry_date').notNull(),
    referenceNo: text('reference_no', { length: 80 }),
    voucherType: text('voucher_type', {
      enum: ['Receipt', 'Payment', 'Contra', 'Journal'],
    }).notNull(),
    accountHead: text('account_head', { length: 160 }).notNull(),
    paymentMode: text('payment_mode', {
      enum: ['Cash', 'Bank', 'Cheque', 'UPI'],
    }).notNull(),
    amount: text({ length: 32 }).notNull(),
    description: text({ length: 255 }).notNull(),
    notes: text(),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [
    index('day_book_entries_company_id_idx').on(table.companyId),
    index('day_book_entries_created_by_user_id_idx').on(table.createdByUserId),
    index('day_book_entries_entry_date_idx').on(table.entryDate),
    index('day_book_entries_voucher_type_idx').on(table.voucherType),
  ],
);

export type DayBookEntry = typeof dayBookEntries.$inferSelect;
export type NewDayBookEntry = typeof dayBookEntries.$inferInsert;
