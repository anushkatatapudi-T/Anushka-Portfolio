// Best-effort per-process abuse protection; durable multi-instance limiting needs shared storage.
const attempts = new Map<string, { count: number; until: number }>();
export function allowRequest(scope: string, request: Request, limit: number, windowMs: number) {
  const now = Date.now();
  attempts.forEach((entry, key) => { if (entry.until <= now) attempts.delete(key); });
  const key = `${scope}:${request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'}`;
  const entry = attempts.get(key) || { count: 0, until: now + windowMs };
  if (attempts.size >= 10000 && !attempts.has(key)) return false;
  attempts.set(key, entry);
  return ++entry.count <= limit;
}
