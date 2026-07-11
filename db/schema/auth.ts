import { sql } from 'drizzle-orm';
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

const timestampColumn = (name: string) =>
  text(name, { mode: 'text' }).notNull().default(sql`CURRENT_TIMESTAMP`);

export const companies = sqliteTable(
  'companies',
  {
    id: text({ length: 36 }).primaryKey(),
    name: text({ length: 120 }).notNull(),
    slug: text({ length: 120 }).notNull(),
    baseCurrency: text('base_currency', { length: 3 }).notNull().default('USD'),
    timezone: text({ length: 64 }).notNull().default('UTC'),
    logoDataUrl: text('logo_data_url'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [uniqueIndex('companies_slug_unique').on(table.slug)],
);

export const users = sqliteTable(
  'users',
  {
    id: text({ length: 36 }).primaryKey(),
    fullName: text('full_name', { length: 120 }).notNull(),
    email: text({ length: 255 }).notNull(),
    passwordHash: text('password_hash', { length: 255 }).notNull(),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    lastLoginAt: text('last_login_at'),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [uniqueIndex('users_email_unique').on(table.email)],
);

export const companyMemberships = sqliteTable(
  'company_memberships',
  {
    companyId: text('company_id', { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    userId: text('user_id', { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: text({ enum: ['super_admin', 'admin', 'manager', 'staff'] }).notNull().default('staff'),
    isPrimary: integer('is_primary', { mode: 'boolean' }).notNull().default(false),
    invitedAt: text('invited_at'),
    joinedAt: text('joined_at'),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [
    primaryKey({ columns: [table.companyId, table.userId] }),
    index('company_memberships_company_id_idx').on(table.companyId),
    index('company_memberships_user_id_idx').on(table.userId),
    index('company_memberships_role_idx').on(table.role),
  ],
);

export const sessions = sqliteTable(
  'sessions',
  {
    id: text({ length: 36 }).primaryKey(),
    userId: text('user_id', { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    companyId: text('company_id', { length: 36 }).references(() => companies.id, {
      onDelete: 'set null',
    }),
    tokenHash: text('token_hash', { length: 255 }).notNull(),
    expiresAt: text('expires_at').notNull(),
    lastSeenAt: text('last_seen_at'),
    ipAddress: text('ip_address', { length: 64 }),
    userAgent: text('user_agent', { length: 512 }),
    revokedAt: text('revoked_at'),
    createdAt: timestampColumn('created_at'),
    updatedAt: timestampColumn('updated_at'),
  },
  (table) => [
    uniqueIndex('sessions_token_hash_unique').on(table.tokenHash),
    index('sessions_user_id_idx').on(table.userId),
    index('sessions_company_id_idx').on(table.companyId),
    index('sessions_expires_at_idx').on(table.expiresAt),
  ],
);

export type Company = typeof companies.$inferSelect;
export type NewCompany = typeof companies.$inferInsert;
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type CompanyMembership = typeof companyMemberships.$inferSelect;
export type NewCompanyMembership = typeof companyMemberships.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
