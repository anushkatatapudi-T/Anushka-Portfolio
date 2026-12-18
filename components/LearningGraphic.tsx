'use client';

import { useEffect, useId, useRef, useState } from 'react';

function useVisibleGraphic() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return { ref, 'data-visible': visible };
}

export function OrbitalSignature() {
  const id = useId().replace(/:/g, '');
  const visibility = useVisibleGraphic();
  return <div {...visibility} className="orbital-signature" aria-hidden="true">
    <svg viewBox="0 0 112 112" focusable="false">
      <defs><path id={`orbit-${id}`} d="M56,12a44,44 0 1,1 -0.01,0"/></defs>
      <circle cx="56" cy="56" r="55" className="signature-paper"/>
      <g className="signature-lettering"><text><textPath href={`#orbit-${id}`} textLength="276">LEARN · BUILD · EXPLORE · REPEAT · </textPath></text></g>
      <circle cx="56" cy="56" r="29" className="signature-core"/>
      <path d="m48 45-11 11 11 11m16-22 11 11-11 11m-6-25-4 28" className="signature-code"/>
    </svg>
  </div>;
}

export default function LearningGraphic({ topics }: { topics: string[] }) {
  const [selected, setSelected] = useState(0);
  const visibility = useVisibleGraphic();
  const list = topics.filter(Boolean);
  const active = Math.min(selected, Math.max(0, list.length-1));
  const focus = list[active] || 'New ideas';
  const rows = [52, 110, 168];
  return <div {...visibility} className="learning-lab">
    <div className="learning-lab-copy">
      <p className="eyebrow">Currently learning / A curious mind at work</p>
      <h3 className="text-2xl sm:text-3xl font-bold mt-3">Connecting ideas.<br/>Building what’s next.</h3>
      <div className="learning-topics mt-6" role="group" aria-label="Explore learning topics">
        {list.map((topic, index) => <button type="button" key={`${topic}-${index}`} className="learning-topic" aria-pressed={active === index} onClick={() => setSelected(index)}>{topic}<span aria-hidden="true">↗</span></button>)}
      </div>
      <p className="learning-focus" role="status">Exploring <strong>{focus}</strong></p>
    </div>
    <div className="neural-art" aria-hidden="true">
      <div className="neural-art-heading"><span>IDEA CONNECTIONS</span><span>01 / ∞</span></div>
      <svg viewBox="0 0 420 220" focusable="false">
        <path className="neural-grid" d="M0 40h420M0 110h420M0 180h420M65 0v220M210 0v220M355 0v220"/>
        {[65, 210].flatMap((x, column) => rows.flatMap((y, row) => rows.map((nextY, nextRow) => <path key={`${column}-${row}-${nextRow}`} className={`neural-wire${row === active%3 || nextRow === active%3 ? ' is-connected' : ''}`} d={`M${x} ${y} C${x+66} ${y},${x+79} ${nextY},${x+145} ${nextY}`} style={{ animationDelay: `${(column+row+nextRow)*-0.8}s` }}/>)))}
        {[65, 210, 355].flatMap((x, column) => rows.map((y, row) => <g key={`${column}-${row}`} className={row === active%3 ? 'neural-node is-connected' : 'neural-node'}><circle cx={x} cy={y} r="13"/><circle cx={x} cy={y} r="4"/></g>))}
        <path className="neural-corner" d="M8 25V8h17m370 0h17v17M8 195v17h17m370 0h17v-17"/>
      </svg>
      <div className="neural-art-footer"><span>Curiosity</span><span className="neural-arrow">→</span><span>Connection</span><span className="neural-arrow">→</span><span>Discovery</span></div>
    </div>
  </div>;
}
