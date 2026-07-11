import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import { findRolePermission, listRolePermissionsByCompany, upsertRolePermission } from './roles.repository.js';
import {
  ALL_PERMISSION_KEYS,
  type ConfigurableRole,
  type PermissionKey,
  type RolePermissionResponse,
} from './roles.types.js';

const CONFIGURABLE_ROLES: ConfigurableRole[] = ['admin', 'manager', 'staff'];

function parseAllowedMenus(raw: string): PermissionKey[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is PermissionKey => ALL_PERMISSION_KEYS.includes(value as PermissionKey));
  } catch {
    return [];
  }
}

export function isConfigurableRole(role: string): role is ConfigurableRole {
  return (CONFIGURABLE_ROLES as string[]).includes(role);
}

export async function getCompanyRolePermissions(
  env: WorkerEnv,
  companyId: string,
): Promise<RolePermissionResponse[]> {
  const db = getDb(env);
  const rows = await listRolePermissionsByCompany(db, companyId);
  const byRole = new Map(rows.map((row) => [row.role, row]));

  return CONFIGURABLE_ROLES.map((role) => {
    const row = byRole.get(role);
    return {
      role,
      allowedMenus: row ? parseAllowedMenus(row.allowedMenus) : [...ALL_PERMISSION_KEYS],
    };
  });
}

export async function getAllowedMenusForRole(
  env: WorkerEnv,
  companyId: string,
  role: string,
): Promise<PermissionKey[]> {
  if (role === 'super_admin') {
    return [...ALL_PERMISSION_KEYS];
  }

  if (!isConfigurableRole(role)) {
    return [];
  }

  const db = getDb(env);
  const row = await findRolePermission(db, companyId, role);

  return row ? parseAllowedMenus(row.allowedMenus) : [...ALL_PERMISSION_KEYS];
}

export async function updateCompanyRolePermissions(
  env: WorkerEnv,
  companyId: string,
  role: string,
  allowedMenus: string[],
): Promise<RolePermissionResponse> {
  if (!isConfigurableRole(role)) {
    throw new Error("Super Admin's permissions cannot be changed and must always have full access");
  }

  const validMenus = allowedMenus.filter((menu): menu is PermissionKey =>
    ALL_PERMISSION_KEYS.includes(menu as PermissionKey),
  );
  const db = getDb(env);
  const now = new Date().toISOString();

  await upsertRolePermission(db, companyId, role, JSON.stringify(validMenus), now);

  return {
    role,
    allowedMenus: validMenus,
  };
}
