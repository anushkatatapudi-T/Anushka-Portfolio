'use client';

import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Eye } from 'lucide-react';

export default function ViewTracker() {
  const [views, setViews] = useState<number | null>(null);
  const requested = useRef(false);

  useEffect(() => {
    // React Strict Mode replays effects in development. Start only one request.
    if (requested.current) return;
    requested.current = true;
    let hasViewed = false;
    try { hasViewed = sessionStorage.getItem('portfolio_viewed') === 'true'; } catch {}
    apiFetch('/api/portfolio/views', hasViewed ? undefined : { method: 'POST' })
      .then(async res => { if (!res.ok) throw new Error('Unable to retrieve views'); return res.json(); })
      .then(data => {
        if (typeof data.count !== 'number') return;
        setViews(data.count);
        if (!hasViewed) { try { sessionStorage.setItem('portfolio_viewed', 'true'); } catch {} }
      })
      .catch(() => {});
  }, []);

  if (views === null) return null;

  return (
    <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full glass-panel border-brand-500/30 text-brand-cyan text-xs font-medium">
      <Eye className="w-3.5 h-3.5" />
      <span>{views.toLocaleString()} Total Views</span>
    </div>
  );
}
