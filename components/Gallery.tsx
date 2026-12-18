'use client';

import Modal from './Modal';
import { useRef, useState, useEffect } from 'react';
import { Camera, Maximize2, X, ChevronLeft, ChevronRight, Tag } from 'lucide-react';
import Image from 'next/image';
import { formatImgUrl } from '@/lib/api';

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
  caption: string;
  visible: boolean;
}

interface GalleryProps {
  gallery: GalleryItem[];
}

export default function Gallery({ gallery }: GalleryProps) {
  const categories = ['All', ...Array.from(new Set(gallery.map(item => item.category)))];
  const touchStart = useRef<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeModalIndex, setActiveModalIndex] = useState<number | null>(null);

  const filteredItems = selectedCategory === 'All'
    ? gallery
    : gallery.filter((item) => item.category === selectedCategory);

  const activeItem = activeModalIndex !== null ? filteredItems[activeModalIndex] : null;

  const handlePrev = () => {
    if (activeModalIndex !== null) {
      setActiveModalIndex((prev) => (prev === 0 ? filteredItems.length - 1 : (prev as number) - 1));
    }
  };

  const handleNext = () => {
    if (activeModalIndex !== null) {
      setActiveModalIndex((prev) => (prev === filteredItems.length - 1 ? 0 : (prev as number) + 1));
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeModalIndex === null) return;
      if (e.key === 'Escape') setActiveModalIndex(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalIndex, filteredItems]);

  return (
    <section id="gallery" className="py-20 relative bg-dark-bg/60 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full glass-panel border-brand-500/30 text-brand-cyan text-xs font-semibold uppercase tracking-wider">
            <Camera className="w-3.5 h-3.5" />
            <span>Beyond the Classroom</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Photo <span className="gradient-text">Gallery</span>
          </h2>
          <p className="text-gray-400 text-sm sm:text-base">
            Real college technical experiences, presentations, awards, and team events.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              aria-pressed={selectedCategory === cat} onClick={() => { setActiveModalIndex(null); setSelectedCategory(cat); }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                selectedCategory === cat
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                  : 'glass-panel text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Responsive Image Grid */}
        <div className="gallery-masonry">
          {filteredItems.map((item, index) => (
            <div
              key={item.id}
              role="button" tabIndex={0} aria-label={`View ${item.title}`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveModalIndex(index); } }} onClick={() => setActiveModalIndex(index)}
              className="glass-panel rounded-2xl overflow-hidden border-white/10 hover:border-brand-cyan/40 transition-all duration-300 cursor-pointer group flex flex-col"
            >
              <div className="relative h-64 w-full bg-dark-card overflow-hidden">
                <img loading="lazy" decoding="async"
                  src={formatImgUrl(item.image)}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="p-3 rounded-full bg-brand-500/80 text-white backdrop-blur-md">
                    <Maximize2 className="w-5 h-5" />
                  </div>
                </div>
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-dark-bg/80 border border-white/10 text-brand-cyan backdrop-blur-md">
                    {item.category}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-1">
                <h3 className="text-sm font-bold text-white group-hover:text-brand-cyan transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                  {item.caption}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>

      {activeItem && <Modal fullScreen title={activeItem.title} onClose={() => setActiveModalIndex(null)}>
        <div onTouchStart={e => { touchStart.current = e.touches[0].clientX; }} onTouchEnd={e => { if (touchStart.current === null) return; const delta = e.changedTouches[0].clientX-touchStart.current; if (delta > 50) handlePrev(); if (delta < -50) handleNext(); touchStart.current = null; }}><img className="w-full max-h-[65vh] object-contain" src={formatImgUrl(activeItem.image)} alt={activeItem.title} /><p className="mt-4">{activeItem.caption}</p></div>
        <div className="flex items-center justify-between mt-5"><button className="studio-secondary" onClick={handlePrev} aria-label="Previous image"><ChevronLeft />Previous</button><span>{(activeModalIndex || 0)+1} / {filteredItems.length}</span><button className="studio-secondary" onClick={handleNext} aria-label="Next image">Next<ChevronRight /></button></div>
      </Modal>}
    </section>
  );
}
