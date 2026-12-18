'use client';
import { useEffect, useState } from 'react';
import Sidebar from '@/components/admin/Sidebar';
import { apiFetch } from '@/lib/api';
import type { Visit } from '@/lib/analytics';

type Analytics = { totalViews: number; recordedVisits: number; matchingVisits: number; devices: Record<string, number>; visits: Visit[]; page: number; pageCount: number };
export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [days, setDays] = useState('30');
  const [device, setDevice] = useState('All');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await apiFetch(`/api/admin/analytics?days=${days}&device=${device}&page=${page}`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to load analytics');
        if (active) { setData(result); setError(''); }
      } catch (e) { if (active) setError(e instanceof Error ? e.message : 'Connection failed'); }
      finally { if (active) setLoading(false); }
    };
    setLoading(true); refresh(); const timer = setInterval(refresh, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [days, device, page]);
  return <div className="flex min-h-screen bg-dark-bg text-gray-100"><Sidebar/><main className="flex-1 min-w-0 p-5 md:p-10 space-y-6">
    <header><p className="eyebrow">Portfolio studio / Audience</p><h1 className="text-3xl font-bold">Visitor analytics</h1><p className="text-sm text-gray-400 mt-2">Anonymous visits, not identified people or unique visitors. Refreshes every 15 seconds.</p></header>
    {error && <p className="error-notice" role="alert">{error}</p>}
    <div className="grid sm:grid-cols-3 gap-4">{[['Historical total views', data?.totalViews],['Visits recorded with details',data?.recordedVisits],['Matching visits',data?.matchingVisits]].map(([name,count]) => <div className="glass-panel rounded-2xl p-5" key={name}><p className="eyebrow">{name}</p><p className="text-3xl font-bold mt-3">{count ?? '—'}</p></div>)}</div>
    <p className="text-sm text-gray-400">Detailed records begin when this feature is enabled; older views have no recoverable visit details. Times below use Asia/Kolkata. Broad location is approximate and unavailable on localhost or hosts without trusted geography. No raw IP addresses, GPS coordinates or full user-agent strings are stored. Do Not Track and Global Privacy Control suppress detailed recording.</p>
    <div className="flex flex-wrap gap-4"><label className="text-sm">Date range<select className="studio-input mt-2" value={days} onChange={e => {setDays(e.target.value);setPage(1);}}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="all">All recorded visits</option></select></label><label className="text-sm">Device<select className="studio-input mt-2" value={device} onChange={e => {setDevice(e.target.value);setPage(1);}}>{['All','Desktop','Mobile','Tablet','Bot','Unknown'].map(name => <option key={name}>{name}</option>)}</select></label></div>
    {data && <div className="flex flex-wrap gap-3 text-sm">{Object.entries(data.devices).map(([name,count]) => <span className="learning-tag" key={name}>{name}: {count}</span>)}</div>}
    <div className="glass-panel rounded-2xl overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr>{['Visit time (IST)','General location','Device','Browser','Operating system'].map(name => <th key={name} className="p-4 border-b border-white/10">{name}</th>)}</tr></thead><tbody>{!loading && data?.visits.map(visit => <tr key={visit.id}><td className="p-4 whitespace-nowrap">{new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(visit.visitedAt))}</td><td className="p-4">{visit.country ? [countryName(visit.country),visit.region].filter(Boolean).join(' / ') : 'Location unavailable'}</td><td className="p-4">{visit.device}</td><td className="p-4">{visit.browser}</td><td className="p-4">{visit.os}</td></tr>)}{(loading || !data?.visits.length) && <tr><td colSpan={5} className="p-8" role="status">{loading ? 'Loading visits…' : 'No visits match these filters.'}</td></tr>}</tbody></table></div>
    {data && <div className="flex items-center gap-4"><button className="studio-secondary" disabled={loading || data.page<=1} onClick={() => setPage(data.page-1)}>Previous</button><span>Page {data.page} of {data.pageCount}</span><button className="studio-secondary" disabled={loading || data.page>=data.pageCount} onClick={() => setPage(data.page+1)}>Next</button></div>}
  </main></div>;
}
function countryName(code: string) { try { return new Intl.DisplayNames(['en'],{type:'region'}).of(code) || code; } catch { return code; } }
