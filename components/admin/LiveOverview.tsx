'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
export default function LiveOverview() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState('');
  const sections = ['projects','certificates','achievements','skills','gallery','education','experience','messages','views'];
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const results = await Promise.all(sections.map(async section => {
          const response = await apiFetch(section === 'messages' ? '/api/admin/messages' : `/api/portfolio/${section}`);
          if (!response.ok) throw new Error('Unable to refresh counts. Your session may have expired.');
          const data = await response.json();
          return [section, section === 'messages' ? data.messages.length : section === 'views' ? data.count : data.length];
        }));
        if (active) { setCounts(Object.fromEntries(results)); setError(''); }
      } catch (e) { if (active) setError(e instanceof Error ? e.message : 'Refresh failed'); }
    };
    refresh(); const timer = setInterval(refresh, 15000);
    return () => { active = false; clearInterval(timer); };
  }, []);
  return <div><p className="text-sm text-gray-400 mb-5" role="status">Counts refresh every 15 seconds.</p>{error && <p role="alert" className="error-notice">{error}</p>}<div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{sections.map(section => <Link key={section} href={section === 'views' ? '/admin/dashboard/analytics' : `/admin/dashboard/${section}`} className="glass-panel rounded-2xl p-6"><p className="eyebrow">{section === 'views' ? 'Page views' : section}</p><p className="text-4xl font-bold mt-4">{counts[section] ?? '—'}</p></Link>)}</div></div>;
}
