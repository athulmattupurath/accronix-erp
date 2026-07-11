import { parseCookies } from '../../lib/cookies.js';
import { empty, json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import {
  createIncomeParticular,
  deleteIncomeParticular,
  getIncomeParticulars,
  updateIncomeParticular,
} from './income-particulars.service.js';
import type { CreateIncomeParticularPayload, UpdateIncomeParticularPayload } from './income-particulars.types.js';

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

export async function listIncomeParticularsHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const particulars = await getIncomeParticulars(context.env, actor);
  return json({ ok: true, data: particulars });
}

export async function createIncomeParticularHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<CreateIncomeParticularPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const particular = await createIncomeParticular(context.env, actor, body);
    return json({ ok: true, data: particular }, { status: 201 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to create particular' },
      { status: 400 },
    );
  }
}

export async function updateIncomeParticularHandler(context: HandlerContext, particularId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<UpdateIncomeParticularPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const particular = await updateIncomeParticular(context.env, actor, particularId, body);
    return json({ ok: true, data: particular });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to update particular' },
      { status: 400 },
    );
  }
}

export async function deleteIncomeParticularHandler(context: HandlerContext, particularId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await deleteIncomeParticular(context.env, actor, particularId);
    return empty({ status: 204 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to delete particular' },
      { status: 400 },
    );
  }
}
