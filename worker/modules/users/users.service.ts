import { generateId, hashPassword } from '../../lib/crypto.js';
import { getDb } from '../../lib/db.js';
import type { WorkerEnv } from '../../lib/env.js';
import {
  findCompanyMember,
  findUserByEmail,
  insertMembership,
  insertUser,
  listCompanyMembers,
  setUserActive,
  updateMembershipRole,
  updateUserFields,
} from './users.repository.js';
import type {
  CompanyUserResponse,
  CreateCompanyUserPayload,
  UpdateCompanyUserPayload,
} from './users.types.js';

interface Actor {
  companyId: string;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function toUserResponse(
  row: Awaited<ReturnType<typeof listCompanyMembers>>[number],
): CompanyUserResponse {
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    isActive: row.isActive,
    role: row.role,
    isPrimary: row.isPrimary,
    createdAt: row.createdAt,
  };
}

export async function getCompanyUsers(env: WorkerEnv, actor: Actor) {
  const db = getDb(env);
  const rows = await listCompanyMembers(db, actor.companyId);
  return rows.map(toUserResponse);
}

export async function createCompanyUser(
  env: WorkerEnv,
  actor: Actor,
  input: CreateCompanyUserPayload,
) {
  const fullName = input.fullName.trim();
  const email = normalizeEmail(input.email);

  if (!fullName) {
    throw new Error('Full name is required');
  }

  if (!email) {
    throw new Error('Email is required');
  }

  if (!input.password || input.password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  const db = getDb(env);
  const now = new Date().toISOString();

  let user = await findUserByEmail(db, email);

  if (user) {
    const existingMembership = await findCompanyMember(db, actor.companyId, user.id);

    if (existingMembership) {
      throw new Error('This user is already a member of your company');
    }
  } else {
    const userId = generateId();
    const passwordHash = await hashPassword(input.password);

    await insertUser(db, {
      id: userId,
      fullName,
      email,
      passwordHash,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    user = await findUserByEmail(db, email);
  }

  if (!user) {
    throw new Error('Failed to create user');
  }

  await insertMembership(db, {
    companyId: actor.companyId,
    userId: user.id,
    role: input.role,
    isPrimary: false,
    joinedAt: now,
    createdAt: now,
    updatedAt: now,
  });

  const member = await findCompanyMember(db, actor.companyId, user.id);

  if (!member) {
    throw new Error('User was created but could not be reloaded');
  }

  return toUserResponse(member);
}

export async function updateCompanyUser(
  env: WorkerEnv,
  actor: Actor,
  userId: string,
  input: UpdateCompanyUserPayload,
) {
  const db = getDb(env);
  const member = await findCompanyMember(db, actor.companyId, userId);

  if (!member) {
    throw new Error('User not found in this company');
  }

  const now = new Date().toISOString();
  const userUpdates: Record<string, unknown> = {};

  if (input.fullName !== undefined) {
    const fullName = input.fullName.trim();

    if (!fullName) {
      throw new Error('Full name is required');
    }

    userUpdates.fullName = fullName;
  }

  if (input.password !== undefined) {
    if (input.password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    userUpdates.passwordHash = await hashPassword(input.password);
  }

  if (Object.keys(userUpdates).length > 0) {
    userUpdates.updatedAt = now;
    await updateUserFields(db, userId, userUpdates);
  }

  if (input.role !== undefined && input.role !== member.role) {
    if (member.isPrimary && input.role !== 'super_admin') {
      throw new Error("The company's primary Super Admin role cannot be changed");
    }

    await updateMembershipRole(db, actor.companyId, userId, input.role, now);
  }

  if (input.isActive !== undefined && input.isActive !== member.isActive) {
    if (member.isPrimary && !input.isActive) {
      throw new Error("The company's primary Super Admin cannot be deactivated");
    }

    await setUserActive(db, userId, input.isActive, now);
  }

  const updated = await findCompanyMember(db, actor.companyId, userId);

  if (!updated) {
    throw new Error('User was updated but could not be reloaded');
  }

  return toUserResponse(updated);
}

export async function deactivateCompanyUser(env: WorkerEnv, actor: Actor, userId: string) {
  const db = getDb(env);
  const member = await findCompanyMember(db, actor.companyId, userId);

  if (!member) {
    throw new Error('User not found in this company');
  }

  if (member.isPrimary) {
    throw new Error("The company's primary owner cannot be deactivated");
  }

  const now = new Date().toISOString();
  await setUserActive(db, userId, false, now);

  const updated = await findCompanyMember(db, actor.companyId, userId);

  if (!updated) {
    throw new Error('User was deactivated but could not be reloaded');
  }

  return toUserResponse(updated);
}
