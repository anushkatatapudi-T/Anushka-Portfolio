'use client';
import { ArrowRight, Trophy, Download, Linkedin, Mail, Github } from 'lucide-react';
import { formatImgUrl } from '@/lib/api';
import { OrbitalSignature } from './LearningGraphic';
interface HeroProps {
  about: { name: string; title: string; shortBio: string; profileImage: string };
  socials: { linkedin: string; github?: string; email: string; resumeUrl: string };
}
export default function Hero({ about, socials }: HeroProps) {
  return <section id="home" className="hero-editorial">
    <div className="hero-copy">
      <p className="eyebrow"><span className="status-dot" /> Passionate about technology. Professional in approach.</p>
      <h1>{about.name}</h1>
      <p className="hero-title">{about.title}</p>
      <p className="hero-bio">{about.shortBio}</p>
      <div className="flex flex-wrap gap-3 mt-8">
        <a className="studio-button" href="#projects">View projects <ArrowRight size={17} /></a>
        <a className="studio-secondary" href="#achievements">View achievements <Trophy size={17} /></a>
        {socials.resumeUrl && <a className="studio-secondary" href={formatImgUrl(socials.resumeUrl)} download target="_blank" rel="noreferrer">Download resume <Download size={17} /></a>}
      </div>
      <div className="flex items-center gap-5 mt-9 text-sm"><span className="eyebrow">Elsewhere</span>
        {socials.linkedin && <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={20}/></a>}
        {socials.github && <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={20}/></a>}
        {socials.email && <a href={`mailto:${socials.email}`} aria-label="Email"><Mail size={20}/></a>}
      </div>
    </div>
    <div className="hero-portrait"><div className="portrait-arc" aria-hidden="true" /><img src={formatImgUrl(about.profileImage)} alt={about.name} fetchPriority="high" /><span className="portrait-note">Learning. Building. Becoming.</span><span className="portrait-spark" aria-hidden="true">✳</span><OrbitalSignature /></div>
    <a href="#about" className="hero-footnote">01 / A little about me <ArrowRight size={16}/></a>
  </section>;
}
