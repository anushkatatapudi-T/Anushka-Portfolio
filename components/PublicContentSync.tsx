'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Notify open public tabs after an admin save, without sending private content.
export default function PublicContentSync() {
  const router = useRouter();
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const refresh = () => { clearTimeout(timeout); timeout = setTimeout(() => router.refresh(), 150); };
    const visible = () => { if (document.visibilityState === 'visible') refresh(); };
    let channel: BroadcastChannel | undefined;
    try {
      channel = new BroadcastChannel('portfolio-content');
      channel.onmessage = event => { if (event.data === 'updated') refresh(); };
    } catch {}
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', visible);
    return () => { clearTimeout(timeout); channel?.close(); window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', visible); };
  }, [router]);
  return null;
}
