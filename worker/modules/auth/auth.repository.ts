import { and, eq, isNull } from 'drizzle-orm';

import { companyMemberships, companies, sessions, users } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function findUserByEmail(db: DbClient, email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}

export async function findCompanyBySlug(db: DbClient, slug: string) {
  return db.query.companies.findFirst({
    where: eq(companies.slug, slug),
  });
}

export async function findMembershipContext(db: DbClient, userId: string, companySlug?: string) {
  const memberships = await db
    .select({
      role: companyMemberships.role,
      isPrimary: companyMemberships.isPrimary,
      companyId: companies.id,
      companyName: companies.name,
      companySlug: companies.slug,
    })
    .from(companyMemberships)
    .innerJoin(companies, eq(companyMemberships.companyId, companies.id))
    .where(eq(companyMemberships.userId, userId));

  if (memberships.length === 0) {
    return null;
  }

  if (companySlug) {
    return memberships.find(
      (membership: (typeof memberships)[number]) => membership.companySlug === companySlug,
    ) ?? null;
  }

  return (
    memberships.find((membership: (typeof memberships)[number]) => membership.isPrimary) ??
    memberships[0] ??
    null
  );
}

export async function createSessionRecord(
  db: DbClient,
  values: typeof sessions.$inferInsert,
) {
  await db.insert(sessions).values(values);
}

export async function createCompany(db: DbClient, values: typeof companies.$inferInsert) {
  await db.insert(companies).values(values);
}

export async function createUser(db: DbClient, values: typeof users.$inferInsert) {
  await db.insert(users).values(values);
}

export async function findMembership(db: DbClient, companyId: string, userId: string) {
  return db.query.companyMemberships.findFirst({
    where: and(eq(companyMemberships.companyId, companyId), eq(companyMemberships.userId, userId)),
  });
}

export async function createMembership(
  db: DbClient,
  values: typeof companyMemberships.$inferInsert,
) {
  await db.insert(companyMemberships).values(values);
}

export async function findSessionContextByTokenHash(db: DbClient, tokenHash: string) {
  const rows = await db
    .select({
      sessionId: sessions.id,
      sessionUserId: sessions.userId,
      expiresAt: sessions.expiresAt,
      revokedAt: sessions.revokedAt,
      userId: users.id,
      fullName: users.fullName,
      email: users.email,
      userActive: users.isActive,
      companyId: companies.id,
      companyName: companies.name,
      companySlug: companies.slug,
      role: companyMemberships.role,
      isPrimary: companyMemberships.isPrimary,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .leftJoin(companies, eq(sessions.companyId, companies.id))
    .leftJoin(
      companyMemberships,
      and(
        eq(companyMemberships.userId, users.id),
        eq(companyMemberships.companyId, sessions.companyId),
      ),
    )
    .where(eq(sessions.tokenHash, tokenHash));

  return rows[0] ?? null;
}

export async function revokeSessionByTokenHash(db: DbClient, tokenHash: string, revokedAt: string) {
  await db
    .update(sessions)
    .set({
      revokedAt,
      updatedAt: revokedAt,
    })
    .where(and(eq(sessions.tokenHash, tokenHash), isNull(sessions.revokedAt)));
}

export async function touchUserLastLogin(db: DbClient, userId: string, timestamp: string) {
  await db
    .update(users)
    .set({
      lastLoginAt: timestamp,
      updatedAt: timestamp,
    })
    .where(eq(users.id, userId));
}
