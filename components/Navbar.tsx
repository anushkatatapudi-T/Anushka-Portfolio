'use client';

import { useState, useEffect, useRef } from 'react';
import { Menu, X, Code, Sparkles, Sun, Moon } from 'lucide-react';

export default function Navbar({ name = 'Tatapudi Anushka' }: { name?: string }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [activeSection, setActiveSection] = useState('#home');
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try { const saved = localStorage.getItem('portfolio-theme'); const value = saved === 'dark'; setDark(value); document.documentElement.dataset.theme = value ? 'dark' : 'light'; } catch {}
  }, []);

  useEffect(() => {
    let frame = 0;
    const updateSection = () => {
      frame = 0;
      const sections = ['home', 'about', 'skills', 'projects', 'certificates', 'achievements', 'resume', 'gallery', 'contact'];
      const current = sections.filter(id => {
        const section = document.getElementById(id);
        return section && section.getBoundingClientRect().top <= innerHeight * 0.3;
      }).pop() || 'home';
      setActiveSection(current === 'resume' ? '#experience' : `#${current}`);
    };
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      if (!frame) frame = requestAnimationFrame(updateSection);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => { window.removeEventListener('scroll', handleScroll); window.removeEventListener('resize', handleScroll); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') { setMobileMenuOpen(false); menuButton.current?.focus(); } };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'About', href: '#about' },
    { name: 'Skills', href: '#skills' },
    { name: 'Projects', href: '#projects' },
    { name: 'Certificates', href: '#certificates' },
    { name: 'Achievements', href: '#achievements' },
    { name: 'Experience', href: '#experience' },
    { name: 'Gallery', href: '#gallery' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'glass-nav py-3 shadow-lg shadow-black/40' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <a href="#home" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#45A29E] to-[#66FCF1] p-0.5 shadow-md shadow-[#66FCF1]/20 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-[#0B0C10] rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#66FCF1]" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-white tracking-tight group-hover:text-[#66FCF1] transition-colors">
                {name}
              </span>
              <span className="text-[10px] text-[#C5C6C7] font-medium uppercase tracking-widest">
                CSE Student
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="portfolio-nav hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                aria-current={activeSection === link.href ? 'location' : undefined}
                className="px-3.5 py-1.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200"
              >
                {link.name}
              </a>
            ))}
          </nav>

          <button className="studio-secondary theme-toggle" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => { const next = !dark; setDark(next); document.documentElement.dataset.theme = next ? 'dark' : 'light'; try { localStorage.setItem('portfolio-theme', next ? 'dark' : 'light'); } catch {} }}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
          {/* Mobile Hamburger Button */}
          <button
            ref={menuButton}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg bg-dark-card border border-white/10 text-gray-300 hover:text-white focus:outline-none"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="portfolio-nav lg:hidden glass-panel border-t border-white/10 px-4 pt-3 pb-6 mt-3 space-y-2">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              aria-current={activeSection === link.href ? 'location' : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2.5 rounded-lg text-base font-medium text-gray-200 hover:text-white hover:bg-brand-500/10 transition-colors"
            >
              {link.name}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
