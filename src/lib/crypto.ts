import crypto from 'crypto';

const DEFAULT_SALT = 'relay-studio-ip-salt-2026';

/**
 * Hashes an IP address using SHA-256 HMAC with a server-side salt.
 * Ensures zero raw IP addresses are permanently persisted to storage.
 */
export function hashIp(ip: string, salt: string = process.env.IP_HASH_SALT || DEFAULT_SALT): string {
  if (!ip) return 'unknown';
  return crypto.createHmac('sha256', salt).update(ip.trim()).digest('hex');
}

function canonicalize(obj: unknown): unknown {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(canonicalize);
  }
  const sortedKeys = Object.keys(obj as Record<string, unknown>).sort();
  const result: Record<string, unknown> = {};
  for (const key of sortedKeys) {
    result[key] = canonicalize((obj as Record<string, unknown>)[key]);
  }
  return result;
}

/**
 * Generates a deterministic SHA-256 hash of a payload for idempotency and approval validation.
 * Canonicalizes keys so ordering discrepancies do not alter hash output.
 */
export function hashPayload(payload: unknown): string {
  const serialized = typeof payload === 'string' ? payload : JSON.stringify(canonicalize(payload));
  return crypto.createHash('sha256').update(serialized).digest('hex');
}
