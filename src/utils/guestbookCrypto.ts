export interface EncryptedNotePayload {
  cipherTextB64: string;
  ivB64: string;
  saltB64: string;
  algorithm: 'AES-GCM-256';
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt a private host note client-side using Web Crypto AES-GCM-256 + PBKDF2.
 * Plaintext never leaves the browser unencrypted.
 */
export async function encryptPrivateNote(
  plaintext: string,
  passphrase: string
): Promise<EncryptedNotePayload> {
  const enc = new TextEncoder();
  const salt = new Uint8Array(new ArrayBuffer(16));
  const iv = new Uint8Array(new ArrayBuffer(12));
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);

  const key = await deriveKey(passphrase, salt);
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plaintext)
  );

  return {
    cipherTextB64: bytesToBase64(new Uint8Array(cipherBuffer)),
    ivB64: bytesToBase64(iv),
    saltB64: bytesToBase64(salt),
    algorithm: 'AES-GCM-256',
  };
}

/**
 * Decrypt a private host note using the host/author passphrase.
 * Returns null if passphrase does not match or payload is corrupted.
 */
export async function decryptPrivateNote(
  payload: EncryptedNotePayload,
  passphrase: string
): Promise<string | null> {
  try {
    const salt = base64ToBytes(payload.saltB64);
    const iv = base64ToBytes(payload.ivB64);
    const cipherBytes = base64ToBytes(payload.cipherTextB64);
    const key = await deriveKey(passphrase, salt);
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipherBytes
    );
    return new TextDecoder().decode(plainBuffer);
  } catch {
    return null;
  }
}

/**
 * Compute a short SHA-256 digital stamp authenticity fingerprint.
 */
export async function computeSealFingerprint(seedText: string): Promise<string> {
  try {
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(seedText)
    );
    const arr = Array.from(new Uint8Array(digest));
    return arr
      .slice(0, 6)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  } catch {
    return 'A9F2C4E108B7';
  }
}

/**
 * Generate a crisp random one-time host passphrase (e.g. NL-8F2K-49TX).
 */
export function generateHostPassphrase(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rand = new Uint8Array(8);
  crypto.getRandomValues(rand);
  const part = (offset: number) =>
    Array.from(rand.slice(offset, offset + 4))
      .map((b) => chars[b % chars.length])
      .join('');
  return `NL-${part(0)}-${part(4)}`;
}
