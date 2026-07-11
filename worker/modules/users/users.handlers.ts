import { parseCookies } from '../../lib/cookies.js';
import { json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import {
  createCompanyUser,
  deactivateCompanyUser,
  getCompanyUsers,
  updateCompanyUser,
} from './users.service.js';
import type { CreateCompanyUserPayload, UpdateCompanyUserPayload } from './users.types.js';

interface HandlerContext {
  env: WorkerEnv;
  request: Request;
}

async function requireActor({ env, request }: HandlerContext) {
  const sessionToken = parseCookies(request).get('session');

  if (!sessionToken) {
    return null;
  }

  const auth = await getCurrentAuth({ env, request }, sessionToken);

  if (!auth?.company) {
    return null;
  }

  return {
    companyId: auth.company.id,
  };
}

export async function listCompanyUsersHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const usersList = await getCompanyUsers(context.env, actor);

  return json({ ok: true, data: usersList });
}

export async function createCompanyUserHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<CreateCompanyUserPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const user = await createCompanyUser(context.env, actor, body);
    return json({ ok: true, data: user }, { status: 201 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to create user' },
      { status: 400 },
    );
  }
}

export async function updateCompanyUserHandler(context: HandlerContext, userId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<UpdateCompanyUserPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const user = await updateCompanyUser(context.env, actor, userId, body);
    return json({ ok: true, data: user });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to update user' },
      { status: 400 },
    );
  }
}

export async function deactivateCompanyUserHandler(context: HandlerContext, userId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const user = await deactivateCompanyUser(context.env, actor, userId);
    return json({ ok: true, data: user });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to deactivate user' },
      { status: 400 },
    );
  }
}
