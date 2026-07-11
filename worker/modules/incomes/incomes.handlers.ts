import { parseCookies } from '../../lib/cookies.js';
import { empty, json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import {
  createIncome,
  deleteIncome,
  getIncomes,
  updateIncome,
} from './incomes.service.js';
import type { CreateIncomePayload, UpdateIncomePayload } from './incomes.types.js';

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
    userId: auth.user.id,
    companyId: auth.company.id,
  };
}

export async function listIncomesHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const incomesList = await getIncomes(context.env, actor);
  return json({ ok: true, data: incomesList });
}

export async function createIncomeHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<CreateIncomePayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const income = await createIncome(context.env, actor, body);
    return json({ ok: true, data: income }, { status: 201 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to create income' },
      { status: 400 },
    );
  }
}

export async function updateIncomeHandler(context: HandlerContext, incomeId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<UpdateIncomePayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const income = await updateIncome(context.env, actor, incomeId, body);
    return json({ ok: true, data: income });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to update income' },
      { status: 400 },
    );
  }
}

export async function deleteIncomeHandler(context: HandlerContext, incomeId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await deleteIncome(context.env, actor, incomeId);
    return empty({ status: 204 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to delete income' },
      { status: 400 },
    );
  }
}
