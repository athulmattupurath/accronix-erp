import { and, eq } from 'drizzle-orm';

import { rolePermissions } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';
import type { ConfigurableRole } from './roles.types.js';

type DbClient = ReturnType<typeof getDb>;

export async function listRolePermissionsByCompany(db: DbClient, companyId: string) {
  return db.query.rolePermissions.findMany({
    where: eq(rolePermissions.companyId, companyId),
  });
}

export async function findRolePermission(db: DbClient, companyId: string, role: ConfigurableRole) {
  return db.query.rolePermissions.findFirst({
    where: and(eq(rolePermissions.companyId, companyId), eq(rolePermissions.role, role)),
  });
}

export async function upsertRolePermission(
  db: DbClient,
  companyId: string,
  role: ConfigurableRole,
  allowedMenus: string,
  now: string,
) {
  const existing = await findRolePermission(db, companyId, role);

  if (existing) {
    await db
      .update(rolePermissions)
      .set({ allowedMenus, updatedAt: now })
      .where(and(eq(rolePermissions.companyId, companyId), eq(rolePermissions.role, role)));
    return;
  }

  await db.insert(rolePermissions).values({
    companyId,
    role,
    allowedMenus,
    createdAt: now,
    updatedAt: now,
  });
}
