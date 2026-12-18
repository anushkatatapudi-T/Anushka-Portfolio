'use client';

import Modal from './Modal';
import { useState } from 'react';
import { Award, ExternalLink, Maximize2, X, Calendar, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { formatImgUrl } from '@/lib/api';

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  credentialUrl?: string;
  image: string;
  category: string;
  description: string;
  status: 'published' | 'draft';
}

interface CertificatesProps {
  certificates: Certificate[];
}

export default function Certificates({ certificates }: CertificatesProps) {
  const [category, setCategory] = useState('All');
  const [zoom, setZoom] = useState(false);
  const categories = ['All', ...Array.from(new Set(certificates.map(c => c.category)))];
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  return (
    <section id="certificates" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full glass-panel border-brand-500/30 text-brand-cyan text-xs font-semibold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            <span>Verified Credentials</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Certifications & <span className="gradient-text">Badges</span>
          </h2>
          <p className="text-gray-400 text-sm sm:text-base">
            Verified technical certifications from recognized industry issuers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">{categories.map(cat => <button key={cat} className={category === cat ? 'studio-button' : 'studio-secondary'} aria-pressed={category === cat} onClick={() => setCategory(cat)}>{cat}</button>)}</div>
        {/* Certificates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {certificates.filter(c => category === 'All' || c.category === category).map((cert) => (
            <div
              key={cert.id}
              className="glass-panel rounded-2xl overflow-hidden border-white/10 hover:border-brand-cyan/40 transition-all duration-300 flex flex-col group"
            >
              {/* Image Preview Container */}
              <div
                role="button" tabIndex={0} aria-label={`Preview ${cert.title}`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setZoom(false); setSelectedCert(cert); } }} onClick={() => { setZoom(false); setSelectedCert(cert); }}
                className="relative h-52 w-full overflow-hidden bg-dark-card cursor-pointer group-hover:opacity-90 transition-opacity"
              >
                {/\.pdf$/i.test(cert.image) ? <div className="p-10 text-xl font-bold">PDF certificate · Preview ↗</div> : <img loading="lazy" decoding="async"
                  src={formatImgUrl(cert.image || '/uploads/ibm-gen-ai-certificate.png')}
                  alt={cert.title}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="p-3 rounded-full bg-brand-500/80 text-white backdrop-blur-md">
                    <Maximize2 className="w-5 h-5" />
                  </div>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-dark-bg/80 border border-white/10 text-brand-cyan backdrop-blur-md">
                    {cert.category}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-white group-hover:text-brand-cyan transition-colors">
                    {cert.title}
                  </h3>
                  <p className="text-xs font-medium text-gray-300">
                    Issuer: <span className="text-gray-100">{cert.issuer}</span>
                  </p>
                  <div className="flex items-center space-x-1.5 text-xs text-gray-400">
                    <Calendar className="w-3.5 h-3.5 text-brand-500" />
                    <span>Completed: {cert.date}</span>
                  </div>
                </div>

                <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed">
                  {cert.description}
                </p>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  {cert.credentialId && (
                    <span className="text-[11px] text-gray-400 font-mono">ID: {cert.credentialId}</span>
                  )}
                  <button
                    onClick={() => { setZoom(false); setSelectedCert(cert); }}
                    className="text-xs font-semibold text-brand-cyan hover:text-white flex items-center space-x-1 ml-auto"
                  >
                    <span>View Certificate</span>
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {selectedCert && <Modal title={selectedCert.title} onClose={() => setSelectedCert(null)}>
        <p className="mb-4">{selectedCert.issuer} · {selectedCert.date}{selectedCert.credentialId ? ` · ID: ${selectedCert.credentialId}` : ''}</p>
        <div className="flex flex-wrap gap-2 mb-4"><button className="studio-secondary" onClick={() => setZoom(!zoom)}>{zoom ? 'Fit certificate' : 'Zoom in'}</button><button className="studio-secondary" onClick={e => { const dialog = e.currentTarget.closest('dialog'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else dialog?.requestFullscreen?.().catch(() => {}); }}>Full screen</button><a className="studio-secondary" href={formatImgUrl(selectedCert.image)} target="_blank" rel="noreferrer">Open original</a>{selectedCert.credentialUrl && <a className="studio-secondary" href={selectedCert.credentialUrl} target="_blank" rel="noreferrer">Verify credential</a>}</div>
        <div className="certificate-canvas" style={{ overflow:'auto', maxHeight:'65vh' }}>{/\.pdf$/i.test(selectedCert.image) ? <iframe title={selectedCert.title} src={formatImgUrl(selectedCert.image)} className="w-full h-[60vh]" /> : <img src={formatImgUrl(selectedCert.image)} alt={selectedCert.title} style={{ width:zoom ? '180%' : '100%', maxWidth:zoom ? 'none' : '100%' }} />}</div><p className="mt-4">{selectedCert.description}</p>
      </Modal>}
    </section>
  );
}
