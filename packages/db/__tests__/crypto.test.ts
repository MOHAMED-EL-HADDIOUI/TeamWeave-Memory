import { describe, it, expect } from 'vitest';
import { hashValue, generateApiKey, verifyApiKey } from '../src/crypto';

describe('Crypto Utilities', () => {
  it('should hash values consistently', () => {
    const value = 'test-api-key';
    const hash1 = hashValue(value);
    const hash2 = hashValue(value);
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64);
  });

  it('should generate valid API keys', () => {
    const { key, prefix, hash } = generateApiKey('tw');
    expect(key).toMatch(/^tw_/);
    expect(prefix).toMatch(/^tw_[a-zA-Z0-9]{8}\.\.\.$/);
    expect(hash).toHaveLength(64);
  });

  it('should verify API keys correctly', () => {
    const { key, hash } = generateApiKey('tw');
    expect(verifyApiKey(key, hash)).toBe(true);
    expect(verifyApiKey('wrong-key', hash)).toBe(false);
  });
});

describe('Encryption', () => {
  const originalEnv = process.env.ENCRYPTION_KEY;
  beforeAll(() => {
    process.env.ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  });
  afterAll(() => {
    process.env.ENCRYPTION_KEY = originalEnv;
  });

  it('should encrypt and decrypt text', async () => {
    const { encrypt, decrypt } = await import('../src/crypto');
    const original = 'Secret message for encryption test';

    const { encrypted, iv, authTag } = encrypt(original);
    expect(encrypted).toBeDefined();
    expect(iv).toBeDefined();
    expect(authTag).toBeDefined();

    const decrypted = decrypt(encrypted, iv, authTag);
    expect(decrypted).toBe(original);
  });

  it('should produce different ciphertext for same plaintext', async encryption', async () => {
    const { encrypt } = await import('../src/crypto');
    const plaintext = 'Test message';

    const result1 = encrypt(plaintext);
    const result2 = encrypt(plaintext);

    expect(result1.encrypted).not.toBe(result2.encrypted);
    expect(result1.iv).not.toBe(result2.iv);
    expect(result1.authTag).not.toBe(result2.authTag);
  });
});