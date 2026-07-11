import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import { findCompanyById, findFirstActiveCompany, updateCompanyDetails } from './company.repository.js';
import type { CompanyBrandingResponse, CompanyDetailsPayload, CompanyDetailsResponse } from './company.types.js';

const MAX_LOGO_DATA_URL_LENGTH = 700_000;

function toCompanyResponse(
  row: NonNullable<Awaited<ReturnType<typeof findCompanyById>>>,
): CompanyDetailsResponse {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    baseCurrency: row.baseCurrency,
    timezone: row.timezone,
    logoDataUrl: row.logoDataUrl,
  };
}

export async function getCompanyBranding(env: WorkerEnv): Promise<CompanyBrandingResponse> {
  const db = getDb(env);
  const company = await findFirstActiveCompany(db);

  return {
    name: company?.name ?? 'Accronix ERP',
    logoDataUrl: company?.logoDataUrl ?? null,
  };
}

export async function getCompanyDetails(env: WorkerEnv, companyId: string) {
  const db = getDb(env);
  const company = await findCompanyById(db, companyId);

  if (!company) {
    throw new Error('Company not found');
  }

  return toCompanyResponse(company);
}

export async function updateCompanyDetailsForCompany(
  env: WorkerEnv,
  companyId: string,
  input: CompanyDetailsPayload,
) {
  const name = input.name.trim();
  const baseCurrency = input.baseCurrency.trim().toUpperCase();
  const timezone = input.timezone.trim();

  if (!name) {
    throw new Error('Company name is required');
  }

  if (!/^[A-Z]{3}$/.test(baseCurrency)) {
    throw new Error('Base currency must be a 3-letter code');
  }

  if (!timezone) {
    throw new Error('Timezone is required');
  }

  let logoDataUrl: string | null | undefined = input.logoDataUrl;

  if (logoDataUrl) {
    if (logoDataUrl.length > MAX_LOGO_DATA_URL_LENGTH) {
      throw new Error('Logo image is too large');
    }

    if (!/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/.test(logoDataUrl)) {
      throw new Error('Logo must be a PNG, JPEG, WEBP, or SVG image');
    }
  }

  const db = getDb(env);
  const existing = await findCompanyById(db, companyId);

  if (!existing) {
    throw new Error('Company not found');
  }

  await updateCompanyDetails(db, companyId, {
    name,
    baseCurrency,
    timezone,
    logoDataUrl: logoDataUrl === undefined ? existing.logoDataUrl : logoDataUrl,
    updatedAt: new Date().toISOString(),
  });

  return getCompanyDetails(env, companyId);
}
