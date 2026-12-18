'use client';
import { useEffect, useState } from 'react';
import type { publicPortfolio } from '@/lib/public-data';
import Education from './Education';
import Experience from './Experience';
export default function ResumeTabs({ data }: { data: ReturnType<typeof publicPortfolio> }) {
  const [active, setActive] = useState('Education');
  useEffect(() => { const sync = () => { if (location.hash === '#experience' || location.hash === '#education') { setActive(location.hash === '#experience' ? 'Experience' : 'Education'); requestAnimationFrame(() => document.getElementById('resume')?.scrollIntoView()); } }; sync(); window.addEventListener('hashchange', sync); return () => window.removeEventListener('hashchange', sync); }, []);
  return <section id="resume" className="resume-section"><div className="extras-section pb-0"><p className="eyebrow">My path so far</p><h2 className="editorial-heading">Learning meets doing.</h2><div className="flex flex-wrap gap-2 mt-6" role="tablist" aria-label="Resume sections">{['Education','Experience','Skills','Achievements'].map(tab => <button id={`tab-${tab}`} key={tab} role="tab" aria-selected={active === tab} aria-controls="resume-panel" tabIndex={active === tab ? 0 : -1} className={active === tab ? 'studio-button' : 'studio-secondary'} onClick={() => setActive(tab)} onKeyDown={e => { const tabs = ['Education','Experience','Skills','Achievements']; if (['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) { e.preventDefault(); const next = e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs[3] : tabs[(tabs.indexOf(tab)+(e.key === 'ArrowRight' ? 1 : 3))%4]; setActive(next); document.getElementById(`tab-${next}`)?.focus(); } }}>{tab}</button>)}</div></div>
    <div id="resume-panel" role="tabpanel" aria-labelledby={`tab-${active}`} tabIndex={0}>
      {active === 'Education' && <Education education={data.education} />}
      {active === 'Experience' && <Experience experience={data.experience} />}
      {active === 'Skills' && <div className="extras-section py-10 flex flex-wrap gap-3">{data.skills.map(s => <span className="learning-tag" key={s.id}>{s.name} · {s.category}</span>)}</div>}
      {active === 'Achievements' && <div className="extras-section py-10 space-y-5">{data.achievements.map(a => <article key={a.id}><h3 className="font-bold">{a.title}</h3><p>{a.date} · {a.description}</p></article>)}</div>}
    </div>{active !== 'Experience' && <span id="experience" />}{active !== 'Education' && <span id="education" />}
  </section>;
}
