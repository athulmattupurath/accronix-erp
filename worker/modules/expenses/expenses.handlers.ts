import { parseCookies } from '../../lib/cookies.js';
import { empty, json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import {
  createExpense,
  deleteExpense,
  getExpenses,
  updateExpense,
} from './expenses.service.js';
import type { CreateExpensePayload, UpdateExpensePayload } from './expenses.types.js';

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

export async function listExpensesHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const expensesList = await getExpenses(context.env, actor);
  return json({ ok: true, data: expensesList });
}

export async function createExpenseHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<CreateExpensePayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const expense = await createExpense(context.env, actor, body);
    return json({ ok: true, data: expense }, { status: 201 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to create expense' },
      { status: 400 },
    );
  }
}

export async function updateExpenseHandler(context: HandlerContext, expenseId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<UpdateExpensePayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const expense = await updateExpense(context.env, actor, expenseId, body);
    return json({ ok: true, data: expense });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to update expense' },
      { status: 400 },
    );
  }
}

export async function deleteExpenseHandler(context: HandlerContext, expenseId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await deleteExpense(context.env, actor, expenseId);
    return empty({ status: 204 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to delete expense' },
      { status: 400 },
    );
  }
}
