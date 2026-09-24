import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryRateLimiter } from '@/features/inquiry/rate-limiter';

describe('InMemoryRateLimiter', () => {
  let limiter: InMemoryRateLimiter;

  beforeEach(() => {
    // 5 requests per 1000ms window: (windowMs, maxRequests)
    limiter = new InMemoryRateLimiter(1000, 5);
  });

  it('allows requests within limit', () => {
    const ip = '192.168.1.10';
    for (let i = 0; i < 5; i++) {
      const result = limiter.isAllowed(ip);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4 - i);
    }
  });

  it('blocks requests once limit is reached', () => {
    const ip = '192.168.1.11';
    for (let i = 0; i < 5; i++) {
      limiter.isAllowed(ip);
    }

    const blocked = limiter.isAllowed(ip);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.resetMs).toBeGreaterThan(0);
  });

  it('tracks different client identifiers independently', () => {
    const ipA = '10.0.0.1';
    const ipB = '10.0.0.2';

    for (let i = 0; i < 5; i++) {
      limiter.isAllowed(ipA);
    }

    expect(limiter.isAllowed(ipA).allowed).toBe(false);
    expect(limiter.isAllowed(ipB).allowed).toBe(true);
  });

  it('resets quota after window expiration', async () => {
    const shortLimiter = new InMemoryRateLimiter(50, 2); // 2 requests per 50ms
    const ip = '127.0.0.1';

    expect(shortLimiter.isAllowed(ip).allowed).toBe(true);
    expect(shortLimiter.isAllowed(ip).allowed).toBe(true);
    expect(shortLimiter.isAllowed(ip).allowed).toBe(false);

    // Wait 65ms for window to reset
    await new Promise((resolve) => setTimeout(resolve, 65));

    expect(shortLimiter.isAllowed(ip).allowed).toBe(true);
  });
});
