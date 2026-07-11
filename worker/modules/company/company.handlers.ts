import { parseCookies } from '../../lib/cookies.js';
import { json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth } from '../auth/auth.service.js';
import { getCompanyBranding, getCompanyDetails, updateCompanyDetailsForCompany } from './company.service.js';
import type { CompanyDetailsPayload } from './company.types.js';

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

export async function getCompanyBrandingHandler(context: HandlerContext) {
  const branding = await getCompanyBranding(context.env);

  return json({ ok: true, data: branding });
}

export async function getCompanyDetailsHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const company = await getCompanyDetails(context.env, actor.companyId);

    return json({ ok: true, data: company });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to load company' },
      { status: 400 },
    );
  }
}

export async function updateCompanyDetailsHandler(context: HandlerContext) {
  const actor = await requireActor(context);

  if (!actor) {
    return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await readJson<CompanyDetailsPayload>(context.request);

  if (!body) {
    return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const company = await updateCompanyDetailsForCompany(context.env, actor.companyId, body);

    return json({ ok: true, data: company });
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to update company' },
      { status: 400 },
    );
  }
}
