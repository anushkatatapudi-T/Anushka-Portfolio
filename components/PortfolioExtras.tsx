'use client';
import { useEffect, useState } from 'react';
import type { publicPortfolio } from '@/lib/public-data';
import Modal from './Modal';
import AnimatedCount from './AnimatedCount';
import LearningGraphic from './LearningGraphic';
import { formatImgUrl } from '@/lib/api';
import { parseAcademicGrade, parseAcademicDetails } from '@/lib/education';
type PublicData = ReturnType<typeof publicPortfolio>;
export default function PortfolioExtras({ data }: { data: PublicData }) {
  const [recruiter, setRecruiter] = useState(false);
  const [copied, setCopied] = useState('');
  const [progress, setProgress] = useState(0);
  const journey = [
    ...data.education.map(e => ({ id: e.id, date: e.startYear, title: e.degree, detail: e.institution })),
    ...data.certificates.map(c => ({ id: c.id, date: c.date, title: c.title, detail: c.issuer })),
    ...data.achievements.map(a => ({ id: a.id, date: a.date, title: a.title, detail: a.event })),
  ].sort((a,b) => (Date.parse(a.date) || 0) - (Date.parse(b.date) || 0));
  useEffect(() => {
    const update = () => { const max = document.documentElement.scrollHeight-innerHeight; setProgress(max > 0 ? scrollY/max*100 : 0); };
    window.addEventListener('scroll', update, { passive: true }); update();
    window.addEventListener('resize', update);
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }), { threshold: 0, rootMargin: '0px 0px -30px 0px' });
    const register = (element: Element, index: number) => {
      if (element.closest('dialog')) return;
      element.classList.add('reveal-ready');
      (element as HTMLElement).style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 65}ms`);
      observer.observe(element);
    };
    document.querySelectorAll('main > section').forEach(register);
    // Observe new cards after filtering and resume tab changes as well.
    const registerCards = () => document.querySelectorAll('#skills .grid > div, #projects .grid > div, #certificates .grid > div, .gallery-masonry > div, .achievement-timeline > li').forEach((element, index) => { if (!element.classList.contains('reveal-ready')) register(element, index); });
    registerCards();
    const mutations = new MutationObserver(changes => { if (changes.some(change => Array.from(change.addedNodes).some(node => node.nodeType === Node.ELEMENT_NODE))) registerCards(); });
    const main = document.getElementById('main-content');
    if (main) mutations.observe(main, { childList: true, subtree: true });
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); observer.disconnect(); mutations.disconnect(); document.querySelectorAll('.reveal-ready').forEach(element => { element.classList.remove('reveal-ready', 'revealed'); (element as HTMLElement).style.removeProperty('--reveal-delay'); }); };
  }, []);
  return <>
    <div className="scroll-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
    <section id="recruiter" className="extras-section">
      <div className="flex flex-wrap justify-between items-end gap-6"><div><p className="eyebrow">At a glance</p><h2 className="editorial-heading">A growing body of work.</h2></div><button className="studio-button" onClick={() => setRecruiter(true)}>Recruiter mode ↗</button></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">{[['Projects',data.projects.length],['Certifications',data.certificates.length],['Achievements',data.achievements.length],['Skills',data.skills.length]].map(([name,count]) => <div className="stat-card" key={name}><AnimatedCount value={Number(count)} /><span>{name}</span></div>)}</div>
      <LearningGraphic topics={data.about.currentInterests} />
      <details className="journey-panel mt-8"><summary className="text-xl font-bold cursor-pointer">Explore my developer journey</summary><ol className="journey-list mt-8">{journey.map(item => <li key={item.id}><span className="eyebrow">{item.date}</span><h3 className="font-bold">{item.title}</h3><p className="text-gray-400 text-sm">{item.detail}</p></li>)}</ol></details>
    </section>
    <div className="copy-email"><button className="studio-secondary" onClick={async () => { try { await navigator.clipboard.writeText(data.socials.email); setCopied('Email copied'); } catch { setCopied(`Copy manually: ${data.socials.email}`); } }}>{copied || 'Copy email'}</button><span className="sr-only" role="status">{copied}</span></div>
    {recruiter && <Modal title={data.about.name} onClose={() => setRecruiter(false)}><p className="text-lg">{data.about.title}</p><p className="mt-3">{data.about.shortBio}</p><h3 className="font-bold mt-6 mb-2">Technical skills</h3><p>{data.skills.map(s => s.name).join(' · ')}</p><h3 className="font-bold mt-6 mb-2">Selected projects</h3>{data.projects.map(p => <article key={p.id} className="mb-4"><h4 className="font-bold">{p.title}</h4><p>{p.shortDescription}</p>{p.liveUrl && <a className="underline" href={p.liveUrl} target="_blank" rel="noreferrer">Live project ↗</a>}</article>)}<h3 className="font-bold mt-6 mb-2">Education</h3>{data.education.map(e => { const { summary, years } = parseAcademicGrade(e.grade); const status = parseAcademicDetails(e.description).status; return <div key={e.id} className="mb-3"><p>{e.degree} · {e.institution} · {e.startYear}–{e.endYear}</p><p>{[summary, ...years.filter(year => year.cgpa).map(year => `Year ${year.year} CGPA: ${year.cgpa}/10`)].filter(Boolean).join(' · ')}</p>{status && <p className="text-sm text-gray-400">{status}</p>}</div>; })}<h3 className="font-bold mt-6 mb-2">Achievements</h3>{data.achievements.map(a => <p key={a.id}>{a.title} · {a.date}</p>)}{data.socials.resumeUrl && <a className="studio-button mt-6" href={formatImgUrl(data.socials.resumeUrl)} download target="_blank" rel="noreferrer">Download resume</a>}</Modal>}
  </>;
}
