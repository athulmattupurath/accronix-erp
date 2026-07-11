import { eq } from 'drizzle-orm';

import { companies } from '../../../db/schema/index.js';
import type { getDb } from '../../lib/db.js';

type DbClient = ReturnType<typeof getDb>;

export async function findCompanyById(db: DbClient, companyId: string) {
  return db.query.companies.findFirst({
    where: eq(companies.id, companyId),
  });
}

export async function findFirstActiveCompany(db: DbClient) {
  return db.query.companies.findFirst({
    where: eq(companies.isActive, true),
  });
}

export async function updateCompanyDetails(
  db: DbClient,
  companyId: string,
  values: {
    name: string;
    baseCurrency: string;
    timezone: string;
    logoDataUrl: string | null;
    updatedAt: string;
  },
) {
  await db.update(companies).set(values).where(eq(companies.id, companyId));
}
