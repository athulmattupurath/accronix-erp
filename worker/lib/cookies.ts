const ONE_DAY_SECONDS = 60 * 60 * 24;

export interface CookieOptions {
  httpOnly?: boolean;
  maxAge?: number;
  path?: string;
  sameSite?: 'Strict' | 'Lax' | 'None';
  secure?: boolean;
}

export function shouldUseSecureCookie(request: Request) {
  const url = new URL(request.url);

  return url.protocol === 'https:' || url.hostname === 'localhost';
}

export function parseCookies(request: Request) {
  const cookieHeader = request.headers.get('cookie');

  if (!cookieHeader) {
    return new Map<string, string>();
  }

  return new Map(
    cookieHeader
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const separatorIndex = part.indexOf('=');

        if (separatorIndex === -1) {
          return [part, ''] as const;
        }

        const key = part.slice(0, separatorIndex);
        const value = part.slice(separatorIndex + 1);

        return [key, decodeURIComponent(value)] as const;
      }),
  );
}

export function createCookie(name: string, value: string, options: CookieOptions = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`];

  parts.push(`Path=${options.path ?? '/'}`);
  parts.push(`SameSite=${options.sameSite ?? 'Lax'}`);

  if (typeof options.maxAge === 'number') {
    parts.push(`Max-Age=${options.maxAge}`);
  }

  if (options.httpOnly ?? true) {
    parts.push('HttpOnly');
  }

  if (options.secure ?? true) {
    parts.push('Secure');
  }

  return parts.join('; ');
}

export function createSessionCookie(
  token: string,
  options: { maxAge?: number; secure?: boolean } = {},
) {
  return createCookie('session', token, {
    httpOnly: true,
    maxAge: options.maxAge ?? ONE_DAY_SECONDS * 7,
    path: '/',
    sameSite: 'Lax',
    secure: options.secure ?? true,
  });
}

export function createExpiredSessionCookie(options: { secure?: boolean } = {}) {
  return createCookie('session', '', {
    httpOnly: true,
    maxAge: 0,
    path: '/',
    sameSite: 'Lax',
    secure: options.secure ?? true,
  });
}
