export function json<T>(data: T, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json; charset=utf-8');

  return new Response(JSON.stringify(data), {
    ...init,
    headers,
  });
}

export function empty(init: ResponseInit = {}) {
  return new Response(null, init);
}

export async function readJson<T>(request: Request): Promise<T | null> {
  const contentType = request.headers.get('content-type') ?? '';

  if (!contentType.includes('application/json')) {
    return null;
  }

  return (await request.json()) as T;
}
