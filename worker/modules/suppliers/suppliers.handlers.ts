import { parseCookies } from '../../lib/cookies.js';
import { empty, json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import {
  createSupplier,
  deleteSupplier,
  getSuppliers,
  updateSupplier,
} from './suppliers.service.js';
import type { CreateSupplierPayload, UpdateSupplierPayload } from './suppliers.types.js';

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

export async function listSuppliersHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const suppliersList = await getSuppliers(context.env, actor);
  return json({ ok: true, data: suppliersList });
}

export async function createSupplierHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<CreateSupplierPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const supplier = await createSupplier(context.env, actor, body);
    return json({ ok: true, data: supplier }, { status: 201 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to create supplier' },
      { status: 400 },
    );
  }
}

export async function updateSupplierHandler(context: HandlerContext, supplierId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<UpdateSupplierPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const supplier = await updateSupplier(context.env, actor, supplierId, body);
    return json({ ok: true, data: supplier });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to update supplier' },
      { status: 400 },
    );
  }
}

export async function deleteSupplierHandler(context: HandlerContext, supplierId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await deleteSupplier(context.env, actor, supplierId);
    return empty({ status: 204 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to delete supplier' },
      { status: 400 },
    );
  }
}
