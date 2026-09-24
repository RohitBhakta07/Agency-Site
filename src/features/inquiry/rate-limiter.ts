interface RateLimitRecord {
  timestamps: number[];
}

export class InMemoryRateLimiter {
  private store: Map<string, RateLimitRecord> = new Map();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(windowMs = 60000, maxRequests = 5) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  isAllowed(key: string): { allowed: boolean; remaining: number; resetMs: number } {
    const now = Date.now();
    const record = this.store.get(key) || { timestamps: [] };

    // Clean up timestamps outside the active window
    const recent = record.timestamps.filter((ts) => now - ts < this.windowMs);

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0];
      const resetMs = Math.max(0, this.windowMs - (now - oldest));
      return {
        allowed: false,
        remaining: 0,
        resetMs,
      };
    }

    recent.push(now);
    this.store.set(key, { timestamps: recent });

    return {
      allowed: true,
      remaining: this.maxRequests - recent.length,
      resetMs: this.windowMs,
    };
  }

  reset(): void {
    this.store.clear();
  }
}

// Global instance for the running server process
export const globalRateLimiter = new InMemoryRateLimiter(60000, 5);
