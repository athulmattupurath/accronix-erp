import { parseCookies } from '../../lib/cookies.js';
import { json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import {
  createManualDayBookEntry,
  deleteCompanyDayBookEntriesForDate,
  getCompanyDayBookEntries,
  replaceCompanyDayBookEntriesForDate,
} from './day-book.service.js';
import type { DayBookEntryPayload } from './day-book.types.js';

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
    userFullName: auth.user.fullName,
    companyId: auth.company.id,
    role: auth.membership?.role ?? null,
  };
}

export async function listDayBookEntriesHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const entries = await getCompanyDayBookEntries(context.env, actor);

  return json({
    ok: true,
    data: entries,
  });
}

export async function createDayBookEntryHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<DayBookEntryPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const entry = await createManualDayBookEntry(context.env, actor, body);

    return json(
      {
        ok: true,
        data: entry,
      },
      { status: 201 },
    );
  } catch (error) {
    return json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to create Day Book entry',
      },
      { status: 400 },
    );
  }
}

export async function deleteDayBookEntriesHandler(context: HandlerContext, entryDate: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  if (actor.role !== 'super_admin') {
    return json({ ok: false, error: 'Only Super Admin can delete Day Book entries' }, { status: 403 });
  }

  try {
    await deleteCompanyDayBookEntriesForDate(context.env, actor, entryDate);

    return json({ ok: true, data: null });
  } catch (error) {
    return json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to delete Day Book entries',
      },
      { status: 400 },
    );
  }
}

export async function replaceDayBookEntriesHandler(context: HandlerContext, entryDate: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<DayBookEntryPayload[]>(context.request);

  if (!body || !Array.isArray(body)) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const entries = await replaceCompanyDayBookEntriesForDate(context.env, actor, entryDate, body);

    return json({
      ok: true,
      data: entries,
    });
  } catch (error) {
    return json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to update Day Book',
      },
      { status: 400 },
    );
  }
}
