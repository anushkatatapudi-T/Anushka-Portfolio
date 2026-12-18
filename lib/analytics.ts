import { randomUUID } from 'crypto';

export interface Visit {
  id: string;
  visitedAt: string;
  device: 'Desktop' | 'Mobile' | 'Tablet' | 'Bot' | 'Unknown';
  browser: string;
  os: string;
  country: string | null;
  region: string | null;
  locationSource: 'hosting provider' | 'unavailable';
}
export function describeDevice(agent: string) {
  const ua = agent.slice(0, 1024);
  const device: Visit['device'] = !ua ? 'Unknown' : /bot|crawler|spider|headless/i.test(ua) ? 'Bot' : /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? 'Tablet' : /Mobile|iPhone|iPod|Android/i.test(ua) ? 'Mobile' : /Windows|Macintosh|Linux|CrOS/i.test(ua) ? 'Desktop' : 'Unknown';
  const browser = /Edg(?:e|A|iOS)?\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /Firefox\/|FxiOS\//.test(ua) ? 'Firefox' : /Chrome\/|CriOS\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Unknown';
  const os = /iPhone|iPad|iPod/.test(ua) ? 'iOS / iPadOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'ChromeOS' : /Macintosh|Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown';
  return { device, browser, os };
}
export function createVisit(request: Request): Visit {
  // Only use platform-injected geography on Vercel; never trust geo headers
  // supplied to the local/custom server, and never make external IP lookups.
  const trusted = process.env.VERCEL === '1';
  const countryHeader = trusted ? request.headers.get('x-vercel-ip-country') : null;
  const country = countryHeader && /^[A-Z]{2}$/.test(countryHeader) ? countryHeader : null;
  const regionHeader = country ? request.headers.get('x-vercel-ip-country-region') : null;
  const region = regionHeader && /^[a-zA-Z0-9-]{1,12}$/.test(regionHeader) ? regionHeader : null;
  return { id: randomUUID(), visitedAt: new Date().toISOString(), ...describeDevice(request.headers.get('user-agent') || ''), country, region, locationSource: country ? 'hosting provider' : 'unavailable' };
}
export function analyticsPage(visits: Visit[], search: URLSearchParams) {
  const days = ['7','30','90'].includes(search.get('days') || '') ? Number(search.get('days')) : 0;
  const cutoff = days ? Date.now() - days*86400000 : 0;
  const device = search.get('device') || 'All';
  const filtered = visits.filter(v => Date.parse(v.visitedAt) >= cutoff && (device === 'All' || v.device === device)).sort((a,b) => Date.parse(b.visitedAt)-Date.parse(a.visitedAt));
  const pageCount = Math.max(1, Math.ceil(filtered.length/50));
  const page = Math.min(pageCount, Math.max(1, Math.floor(Number(search.get('page')) || 1)));
  const devices = Object.fromEntries(['Desktop','Mobile','Tablet','Bot','Unknown'].map(name => [name, filtered.filter(v => v.device === name).length]));
  return { recordedVisits: visits.length, matchingVisits: filtered.length, devices, visits: filtered.slice((page-1)*50,page*50), page, pageCount };
}
