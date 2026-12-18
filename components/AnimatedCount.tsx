'use client';
import { useEffect, useRef, useState } from 'react';
export default function AnimatedCount({ value }: { value: number }) {
  const ref = useRef<HTMLElement>(null);
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect(); const start = performance.now();
      const tick = (now: number) => { const progress = Math.min(1,(now-start)/650); setDisplay(Math.round(value*progress)); if (progress<1) frame=requestAnimationFrame(tick); };
      frame=requestAnimationFrame(tick);
    });
    observer.observe(ref.current!);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <strong ref={ref} aria-label={String(value)}><span aria-hidden="true">{display}</span></strong>;
}
