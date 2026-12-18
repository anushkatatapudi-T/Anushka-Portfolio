import type { PortfolioData } from './db';
export function publicPortfolio(data: PortfolioData) {
  return {
    about: data.about, socials: data.socials,
    projects: data.projects.filter(p => p.status === 'published').sort((a,b) => a.order-b.order),
    skills: data.skills.filter(s => s.visible).sort((a,b) => a.order-b.order),
    certificates: data.certificates.filter(c => c.status === 'published'),
    achievements: data.achievements.filter(a => a.status === 'published'),
    gallery: data.gallery.filter(g => g.visible),
    education: [...data.education].sort((a,b) => a.order-b.order),
    experience: [...data.experience].sort((a,b) => a.order-b.order),
  };
}
