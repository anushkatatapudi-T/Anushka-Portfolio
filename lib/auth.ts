import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { createHash, timingSafeEqual } from 'crypto';

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error('Admin authentication requires a JWT_SECRET of at least 32 characters');
  return value;
}
export function verifyAdminPassword(password: unknown): boolean {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured || typeof password !== 'string' || password.length > 1024) return false;
  const hash = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(password), hash(configured));
}
export function createAdminToken(): string {
  return jwt.sign({ role: 'admin', user: 'anushka' }, secret(), { expiresIn: '7d', algorithm: 'HS256' });
}
export function verifyAdminToken(token: string): boolean {
  try {
    const decoded = jwt.verify(token, secret(), { algorithms: ['HS256'] }) as jwt.JwtPayload;
    return decoded.role === 'admin';
  } catch { return false; }
}
export function isAuthorized(): boolean {
  const token = cookies().get('admin_session')?.value;
  return !!token && verifyAdminToken(token);
}
