import { and, eq } from 'drizzle-orm';

import { companyMemberships, users } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';
import type { CompanyRole } from './users.types.js';

type DbClient = ReturnType<typeof getDb>;

export async function listCompanyMembers(db: DbClient, companyId: string) {
  return db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      isActive: users.isActive,
      createdAt: users.createdAt,
      role: companyMemberships.role,
      isPrimary: companyMemberships.isPrimary,
    })
    .from(companyMemberships)
    .innerJoin(users, eq(companyMemberships.userId, users.id))
    .where(eq(companyMemberships.companyId, companyId))
    .orderBy(users.createdAt);
}

export async function findCompanyMember(db: DbClient, companyId: string, userId: string) {
  const rows = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      isActive: users.isActive,
      passwordHash: users.passwordHash,
      createdAt: users.createdAt,
      role: companyMemberships.role,
      isPrimary: companyMemberships.isPrimary,
    })
    .from(companyMemberships)
    .innerJoin(users, eq(companyMemberships.userId, users.id))
    .where(and(eq(companyMemberships.companyId, companyId), eq(companyMemberships.userId, userId)));

  return rows[0] ?? null;
}

export async function findUserByEmail(db: DbClient, email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}

export async function insertUser(db: DbClient, values: typeof users.$inferInsert) {
  await db.insert(users).values(values);
}

export async function insertMembership(db: DbClient, values: typeof companyMemberships.$inferInsert) {
  await db.insert(companyMemberships).values(values);
}

export async function updateUserFields(
  db: DbClient,
  userId: string,
  values: Partial<typeof users.$inferInsert>,
) {
  await db.update(users).set(values).where(eq(users.id, userId));
}

export async function updateMembershipRole(
  db: DbClient,
  companyId: string,
  userId: string,
  role: CompanyRole,
  updatedAt: string,
) {
  await db
    .update(companyMemberships)
    .set({ role, updatedAt })
    .where(and(eq(companyMemberships.companyId, companyId), eq(companyMemberships.userId, userId)));
}

export async function setUserActive(db: DbClient, userId: string, isActive: boolean, updatedAt: string) {
  await db.update(users).set({ isActive, updatedAt }).where(eq(users.id, userId));
}
