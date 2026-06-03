import 'server-only';
import { createHash, randomBytes } from 'node:crypto';

/** Generate a random URL-safe token and its SHA-256 hash (store the hash, email the token). */
export function generateToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
