import { describe, it, expect } from 'vitest';
import { hashIp, hashPayload } from '@/lib/crypto';

describe('Crypto Utility', () => {
  it('hashes IP addresses into a 64-character SHA-256 hexadecimal string', () => {
    const ip = '192.168.1.1';
    const hash1 = hashIp(ip, 'test-salt');
    const hash2 = hashIp(ip, 'test-salt');

    expect(hash1).toHaveLength(64);
    expect(hash1).toMatch(/^[a-f0-9]{64}$/);
    // Deterministic with same salt
    expect(hash1).toBe(hash2);
    // Raw IP should never be in the hash
    expect(hash1).not.toContain(ip);
  });

  it('produces different hashes for different salts', () => {
    const ip = '10.0.0.1';
    const hashA = hashIp(ip, 'salt-a');
    const hashB = hashIp(ip, 'salt-b');

    expect(hashA).not.toBe(hashB);
  });

  it('handles empty or missing IP safely', () => {
    expect(hashIp('')).toBe('unknown');
  });

  it('hashes payload objects deterministically regardless of key order', () => {
    const payload = { service: 'leads', name: 'John Doe', amount: 1500 };
    const hash = hashPayload(payload);

    expect(hash).toHaveLength(64);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hashPayload(payload)).toBe(hash);

    // Permuted key order must yield the exact same hash
    const reordered = { amount: 1500, service: 'leads', name: 'John Doe' };
    expect(hashPayload(reordered)).toBe(hash);
  });
});
