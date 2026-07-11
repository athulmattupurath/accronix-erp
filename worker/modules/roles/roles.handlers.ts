import { parseCookies } from '../../lib/cookies.js';
import { json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import { getAllowedMenusForRole, getCompanyRolePermissions, updateCompanyRolePermissions } from './roles.service.js';
import type { UpdateRolePermissionsPayload } from './roles.types.js';

interface HandlerContext {
  env: WorkerEnv;
  request: Request;
}

async function requireAuthedActor({ env, request }: HandlerContext) {
  const sessionToken = parseCookies(request).get('session');

  if (!sessionToken) {
    return null;
  }

  const auth = await getCurrentAuth({ env, request }, sessionToken);

  if (!auth?.company || !auth.membership) {
    return null;
  }

  return {
    companyId: auth.company.id,
    role: auth.membership.role,
  };
}

export async function getMyRolePermissionsHandler(context: HandlerContext) {
  const actor = await requireAuthedActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const allowedMenus = await getAllowedMenusForRole(context.env, actor.companyId, actor.role);

  return json({ ok: true, data: { role: actor.role, allowedMenus } });
}

export async function listRolePermissionsHandler(context: HandlerContext) {
  const actor = await requireAuthedActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  if (actor.role !== 'super_admin') {
    return json({ ok: false, error: 'Only Super Admin can manage role permissions' }, { status: 403 });
  }

  const permissions = await getCompanyRolePermissions(context.env, actor.companyId);

  return json({ ok: true, data: permissions });
}

export async function updateRolePermissionsHandler(context: HandlerContext, role: string) {
  const actor = await requireAuthedActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  if (actor.role !== 'super_admin') {
    return json({ ok: false, error: 'Only Super Admin can manage role permissions' }, { status: 403 });
  }

  const body = await readJson<UpdateRolePermissionsPayload>(context.request);

  if (!body || !Array.isArray(body.allowedMenus)) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const updated = await updateCompanyRolePermissions(context.env, actor.companyId, role, body.allowedMenus);
    return json({ ok: true, data: updated });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to update role permissions' },
      { status: 400 },
    );
  }
}
