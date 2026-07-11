import { sql } from 'drizzle-orm';
import { primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { companies } from './auth.js';

const timestampColumn = (name: string) =>
  text(name, { mode: 'text' }).notNull().default(sql`CURRENT_TIMESTAMP`);

export const rolePermissions = sqliteTable(
  'role_permissions',
  {
    companyId: text('company_id', { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    role: text({ enum: ['admin', 'manager', 'staff'] }).notNull(),
    allowedMenus: text('allowed_menus').notNull(),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [primaryKey({ columns: [table.companyId, table.role] })],
);

export type RolePermission = typeof rolePermissions.$inferSelect;
export type NewRolePermission = typeof rolePermissions.$inferInsert;
