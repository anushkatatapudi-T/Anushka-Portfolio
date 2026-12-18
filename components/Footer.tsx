'use client';

import Link from 'next/link';
import { Sparkles, ArrowUp } from 'lucide-react';
import ViewTracker from '@/components/ViewTracker';

export default function Footer({ name = 'Tatapudi Anushka', title = 'Computer Science Engineering Student & Aspiring AI/ML Engineer' }: { name?: string; title?: string }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <footer className="py-12 bg-dark-bg border-t border-white/10 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-cyan">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-white font-bold text-base block">{name}</span>
              <span className="text-xs text-gray-400">{title}</span>
            </div>
          </div>

          <div className="flex flex-col items-center space-y-2 text-xs text-gray-400">
            <ViewTracker />
            <span className="max-w-md text-center">Anonymous visit time and device details are recorded; broad location is included when available. Do Not Track is respected.</span>
            <span>&copy; {new Date().getFullYear()} {name}. Built with Next.js & Tailwind CSS.</span>
            <Link href="/admin/login" className="hover:text-brand-cyan transition-colors underline opacity-70 hover:opacity-100">
              Admin Portal
            </Link>
          </div>

          <button
            onClick={scrollToTop}
            className="p-3 rounded-full glass-panel border-white/10 text-gray-300 hover:text-white hover:border-brand-500/40 transition-all group"
            aria-label="Back to top"
          >
            <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </footer>
  );
}
