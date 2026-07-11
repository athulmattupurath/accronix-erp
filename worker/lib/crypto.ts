const encoder = new TextEncoder();

function bytesToBase64(bytes: ArrayBuffer) {
  let binary = '';
  const view = new Uint8Array(bytes);

  for (const byte of view) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function base64ToBytes(value: string) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

async function derivePasswordHash(password: string, salt: Uint8Array) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations: 100_000,
    },
    keyMaterial,
    256,
  );

  return bytesToBase64(derivedBits);
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derivePasswordHash(password, salt);

  return `pbkdf2_sha256$100000$${bytesToBase64(salt.buffer)}$${hash}`;
}

export async function verifyPassword(password: string, passwordHash: string) {
  const [algorithm, iterationsText, saltBase64, expectedHash] = passwordHash.split('$');

  if (algorithm !== 'pbkdf2_sha256' || !iterationsText || !saltBase64 || !expectedHash) {
    return false;
  }

  const iterations = Number(iterationsText);

  if (!Number.isFinite(iterations) || iterations <= 0) {
    return false;
  }

  const salt = base64ToBytes(saltBase64);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations,
    },
    keyMaterial,
    256,
  );

  return bytesToBase64(derivedBits) === expectedHash;
}

export function generateId() {
  return crypto.randomUUID();
}

export function generateSessionToken() {
  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));

  return bytesToBase64(tokenBytes.buffer);
}

export async function hashSessionToken(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(token));

  return bytesToBase64(digest);
}
