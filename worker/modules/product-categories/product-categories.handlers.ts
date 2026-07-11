import { parseCookies } from '../../lib/cookies.js';
import { empty, json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import {
  createProductCategory,
  deleteProductCategory,
  getProductCategories,
  updateProductCategory,
} from './product-categories.service.js';
import type {
  CreateProductCategoryPayload,
  UpdateProductCategoryPayload,
} from './product-categories.types.js';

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

export async function listProductCategoriesHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const categories = await getProductCategories(context.env, actor);
  return json({ ok: true, data: categories });
}

export async function createProductCategoryHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<CreateProductCategoryPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const category = await createProductCategory(context.env, actor, body);
    return json({ ok: true, data: category }, { status: 201 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to create category' },
      { status: 400 },
    );
  }
}

export async function updateProductCategoryHandler(context: HandlerContext, categoryId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<UpdateProductCategoryPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const category = await updateProductCategory(context.env, actor, categoryId, body);
    return json({ ok: true, data: category });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to update category' },
      { status: 400 },
    );
  }
}

export async function deleteProductCategoryHandler(context: HandlerContext, categoryId: string) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await deleteProductCategory(context.env, actor, categoryId);
    return empty({ status: 204 });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to delete category' },
      { status: 400 },
    );
  }
}
