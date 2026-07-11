import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import { generateId, generateSessionToken, hashSessionToken, verifyPassword } from '../../lib/crypto.js';
import {
  createCompany,
  createMembership,
  createSessionRecord,
  createUser,
  findCompanyBySlug,
  findMembership,
  findMembershipContext,
  findSessionContextByTokenHash,
  findUserByEmail,
  revokeSessionByTokenHash,
  touchUserLastLogin,
} from './auth.repository.js';
import { hashPassword } from '../../lib/crypto.js';

interface ServiceContext {
  env: WorkerEnv;
  request: Request;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function readClientIp(request: Request) {
  return request.headers.get('CF-Connecting-IP');
}

function readUserAgent(request: Request) {
  return request.headers.get('user-agent');
}

function sessionExpiryDate() {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date;
}

export async function loginWithPassword(
  { env, request }: ServiceContext,
  input: { email: string; password: string; companySlug?: string },
) {
  const db = getDb(env);
  const email = normalizeEmail(input.email);
  const user = await findUserByEmail(db, email);

  if (!user || !user.isActive) {
    return null;
  }

  const isPasswordValid = await verifyPassword(input.password, user.passwordHash);

  if (!isPasswordValid) {
    return null;
  }

  const membership = await findMembershipContext(db, user.id, input.companySlug);

  if (!membership) {
    return null;
  }

  const now = new Date().toISOString();
  const expiresAt = sessionExpiryDate().toISOString();
  const sessionToken = generateSessionToken();
  const tokenHash = await hashSessionToken(sessionToken);

  await createSessionRecord(db, {
    id: generateId(),
    userId: user.id,
    companyId: membership.companyId,
    tokenHash,
    expiresAt,
    ipAddress: readClientIp(request),
    userAgent: readUserAgent(request),
    lastSeenAt: now,
    createdAt: now,
    updatedAt: now,
  });

  await touchUserLastLogin(db, user.id, now);

  return {
    sessionToken,
    expiresAt,
    auth: {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
      },
      company: {
        id: membership.companyId,
        name: membership.companyName,
        slug: membership.companySlug,
      },
      membership: {
        role: membership.role,
        isPrimary: membership.isPrimary,
      },
    },
  };
}

export async function getCurrentAuth({ env }: ServiceContext, sessionToken: string) {
  const db = getDb(env);
  const tokenHash = await hashSessionToken(sessionToken);
  const session = await findSessionContextByTokenHash(db, tokenHash);

  if (!session || session.revokedAt || new Date(session.expiresAt).getTime() <= Date.now()) {
    return null;
  }

  if (!session.userActive) {
    return null;
  }

  return {
    user: {
      id: session.userId,
      fullName: session.fullName,
      email: session.email,
    },
    company: session.companyId
      ? {
          id: session.companyId,
          name: session.companyName!,
          slug: session.companySlug!,
        }
      : null,
    membership: session.role
      ? {
          role: session.role,
          isPrimary: Boolean(session.isPrimary),
        }
      : null,
  };
}

export async function logoutByToken({ env }: ServiceContext, sessionToken: string) {
  const db = getDb(env);
  const tokenHash = await hashSessionToken(sessionToken);

  await revokeSessionByTokenHash(db, tokenHash, new Date().toISOString());
}

export async function seedDemoAdmin({ env }: Pick<ServiceContext, 'env'>) {
  const db = getDb(env);
  const now = new Date().toISOString();

  let company = await findCompanyBySlug(db, 'demo-company');

  if (!company) {
    const companyId = generateId();

    await createCompany(db, {
      id: companyId,
      name: 'Demo Company',
      slug: 'demo-company',
      baseCurrency: 'SAR',
      timezone: 'UTC',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    company = await findCompanyBySlug(db, 'demo-company');
  }

  if (!company) {
    throw new Error('Failed to create demo auth records');
  }

  const seededUsers = await Promise.all(
    [
      { fullName: 'Super Admin', email: 'superadmin@gmail.com', password: 'Admin!@1243', role: 'super_admin' as const, isPrimary: true },
      { fullName: 'Admin User', email: 'admin@gmail.com', password: 'Admin!@1243', role: 'admin' as const, isPrimary: false },
    ].map(async (seed) => {
      let user = await findUserByEmail(db, seed.email);

      if (!user) {
        const userId = generateId();
        const passwordHash = await hashPassword(seed.password);

        await createUser(db, {
          id: userId,
          fullName: seed.fullName,
          email: seed.email,
          passwordHash,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });

        user = await findUserByEmail(db, seed.email);
      }

      if (!user) {
        throw new Error(`Failed to create demo user ${seed.email}`);
      }

      const membership = await findMembership(db, company!.id, user.id);

      if (!membership) {
        await createMembership(db, {
          companyId: company!.id,
          userId: user.id,
          role: seed.role,
          isPrimary: seed.isPrimary,
          joinedAt: now,
          createdAt: now,
          updatedAt: now,
        });
      }

      return {
        email: user.email,
        password: seed.password,
      };
    }),
  );

  return {
    company: {
      name: company.name,
      slug: company.slug,
    },
    users: seededUsers,
  };
}
