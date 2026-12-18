export const basePath = process.env.__NEXT_ROUTER_BASEPATH || '';
export function siteUrl(path: string) { return `${basePath}${path}`; }
export async function apiFetch(endpoint: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(siteUrl(endpoint), { ...options, cache: 'no-store', credentials: 'same-origin' });
  const contentWrite = options?.method && !['GET', 'HEAD'].includes(options.method.toUpperCase()) && ((endpoint.startsWith('/api/portfolio/') && !endpoint.startsWith('/api/portfolio/views')) || endpoint === '/api/admin/reorder');
  if (response.ok && contentWrite && typeof window !== 'undefined') {
    try { const channel = new BroadcastChannel('portfolio-content'); channel.postMessage('updated'); channel.close(); } catch {}
  }
  return response;
}
export function formatImgUrl(url?: string): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  const clean = url.replace(/^\/portfolio\//, '/');
  return siteUrl(clean.startsWith('/') ? clean : `/${clean}`);
}
