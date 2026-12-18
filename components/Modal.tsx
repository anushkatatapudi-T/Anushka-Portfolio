'use client';
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
export default function Modal({ title, onClose, children, fullScreen = false }: { title: string; onClose: () => void; children: React.ReactNode; fullScreen?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    const dialog = ref.current!;
    dialog.showModal(); document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  return <dialog ref={ref} aria-label={title} onCancel={e => { e.preventDefault(); onClose(); }} className={`portfolio-dialog${fullScreen ? ' gallery-fullscreen' : ''}`} onClick={e => { if (e.target === e.currentTarget) onClose(); }}><div className="p-5 sm:p-8"><header className="flex items-start justify-between gap-4 mb-6"><h2 className="text-2xl font-bold">{title}</h2><button type="button" autoFocus onClick={onClose} className="studio-secondary" aria-label="Close dialog"><X size={20} /></button></header>{children}</div></dialog>;
}
