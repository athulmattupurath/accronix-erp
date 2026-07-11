import {
  createExpiredSessionCookie,
  createSessionCookie,
  parseCookies,
  shouldUseSecureCookie,
} from '../../lib/cookies.js';
import { json, readJson } from '../../lib/http.js';
import type { WorkerEnv } from '../../lib/env.js';
import { getCurrentAuth, loginWithPassword, logoutByToken, seedDemoAdmin } from './auth.service.js';
import type { LoginRequestBody } from './auth.types.js';

interface HandlerContext {
  env: WorkerEnv;
  request: Request;
}

function unauthorized(message = 'Unauthorized') {
  return json(
    {
      ok: false,
      error: message,
    },
    { status: 401 },
  );
}

export async function loginHandler({ env, request }: HandlerContext) {
  const body = await readJson<LoginRequestBody>(request);

  if (!body?.email || !body.password) {
    return json(
      {
        ok: false,
        error: 'Email and password are required',
      },
      { status: 400 },
    );
  }

  const result = await loginWithPassword({ env, request }, body);

  if (!result) {
    return unauthorized('Invalid email or password');
  }

  return json(
    {
      ok: true,
      data: result.auth,
    },
    {
      headers: {
        'set-cookie': createSessionCookie(result.sessionToken, {
          secure: shouldUseSecureCookie(request),
        }),
      },
    },
  );
}

export async function logoutHandler({ env, request }: HandlerContext) {
  const sessionToken = parseCookies(request).get('session');

  if (sessionToken) {
    await logoutByToken({ env, request }, sessionToken);
  }

  return json(
    {
      ok: true,
    },
    {
      headers: {
        'set-cookie': createExpiredSessionCookie({
          secure: shouldUseSecureCookie(request),
        }),
      },
    },
  );
}

export async function meHandler({ env, request }: HandlerContext) {
  const sessionToken = parseCookies(request).get('session');

  if (!sessionToken) {
    return unauthorized();
  }

  const auth = await getCurrentAuth({ env, request }, sessionToken);

  if (!auth) {
    return unauthorized();
  }

  return json({
    ok: true,
    data: auth,
  });
}

export async function seedDemoAdminHandler({ env }: HandlerContext) {
  const result = await seedDemoAdmin({ env });

  return json({
    ok: true,
    message: 'Demo admin user is ready',
    data: result,
  });
}
