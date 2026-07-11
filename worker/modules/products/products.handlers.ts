import { parseCookies } from '../../lib/cookies.js';
import { empty, json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from './products.service.js';
import type { CreateProductPayload, UpdateProductPayload } from './products.types.js';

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

export async function listProductsHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const productsList = await getProducts(context.env, actor);
  return json({ ok: true, data: productsList });
}

export async function createProductHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<CreateProductPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const product = await createProduct(context.env, actor, body);
    return json({ ok: true, data: product }, { status: 201 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to create product' },
      { status: 400 },
    );
  }
}

export async function updateProductHandler(context: HandlerContext, productId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<UpdateProductPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const product = await updateProduct(context.env, actor, productId, body);
    return json({ ok: true, data: product });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to update product' },
      { status: 400 },
    );
  }
}

export async function deleteProductHandler(context: HandlerContext, productId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await deleteProduct(context.env, actor, productId);
    return empty({ status: 204 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to delete product' },
      { status: 400 },
    );
  }
}
