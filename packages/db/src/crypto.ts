import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

export function generateEncryptionKey(): string {
  return crypto.randomBytes(KEY_LENGTH).toString('base64');
}

export function deriveKey(password: string, salt: string): Buffer {
  return crypto.pbkdf2Sync(password, salt, 100000, KEY_LENGTH, 'sha256');
}

export function encrypt(text: string, key: string): { encrypted: string; iv: string; authTag: string } {
  const iv = crypto.randomBytes(IV_LENGTH);
  const keyBuffer = Buffer.from(key, 'base64');
  const cipher = crypto.createCipheriv(ALGORITHM, keyBuffer, iv);

  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    encrypted: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
  };
}

export function decrypt(encrypted: string, key: string, iv: string, authTag: string): string {
  const keyBuffer = Buffer.from(key, 'base64');
  const ivBuffer = Buffer.from(iv, 'base64');
  const authTagBuffer = Buffer.from(authTag, 'base64');

  const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, ivBuffer);
  decipher.setAuthTag(authTagBuffer);

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encrypted, 'base64')),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}

export function encryptField(value: string, key: string): string {
  const { encrypted, iv, authTag } = encrypt(value, key);
  return JSON.stringify({ encrypted, iv, authTag });
}

export function decryptField(encryptedData: string, key: string): string {
  const { encrypted, iv, authTag } = JSON.parse(encryptedData);
  return decrypt(encrypted, key, iv, authTag);
}

export function hashValue(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function generateApiKey(prefix: string = 'tw'): { key: string; prefix: string; hash: string } {
  const randomBytes = crypto.randomBytes(24).toString('base64url');
  const key = `${prefix}_${randomBytes}`;
  const prefixStr = `${prefix}_${randomBytes.slice(0, 8)}...`;
  const hash = hashValue(key);
  return { key, prefix: prefixStr, hash };
}

export function verifyApiKey(key: string, hash: string): boolean {
  const keyHash = hashValue(key);

  if (keyHash.length !== hash.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(keyHash, 'hex'),
    Buffer.from(hash, 'hex')
  );
}

export function generateInviteToken(): string {
  return crypto.randomBytes(32).toString('hex');
}