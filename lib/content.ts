// Field definitions shared by the existing API routes and admin editors.
export const contentFields = {
  projects: { title: '', type: '', shortDescription: '', fullDescription: '', technologies: [] as string[], image: '', liveUrl: '', githubUrl: '', contribution: '', features: [] as string[], challenges: [] as string[], learned: [] as string[], status: 'draft', order: 0 },
  certificates: { title: '', issuer: '', date: '', credentialId: '', credentialUrl: '', image: '', category: '', description: '', status: 'draft' },
  achievements: { title: '', event: '', organization: '', description: '', date: '', image: '', category: '', status: 'draft' },
  skills: { name: '', category: '', icon: '', order: 0, visible: false },
  education: { institution: '', degree: '', specialization: '', startYear: '', endYear: '', grade: '', description: '', order: 0 },
  experience: { organization: '', position: '', startDate: '', endDate: '', description: '', responsibilities: [] as string[], logo: '', order: 0 },
  gallery: { title: '', category: '', image: '', caption: '', visible: false },
  about: { name: '', title: '', shortBio: '', fullBio: '', profileImage: '', careerGoal: '', currentInterests: [] as string[] },
  socials: { linkedin: '', github: '', email: '', resumeUrl: '' },
};
export type ContentSection = keyof typeof contentFields;
export const singleton = (section: ContentSection) => section === 'about' || section === 'socials';
export const requiredFields: Record<ContentSection, string[]> = {
  projects: ['title', 'shortDescription'], certificates: ['title', 'issuer'], achievements: ['title'],
  skills: ['name', 'category'], education: ['institution', 'degree'], experience: ['organization', 'position'],
  gallery: ['title', 'image'], about: ['name', 'title', 'shortBio', 'fullBio'], socials: ['email'],
};
export function validateContent(section: ContentSection, value: unknown): string | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 'Expected a record';
  const record = value as Record<string, unknown>;
  for (const [key, item] of Object.entries(record)) {
    if (key === 'id') { if (singleton(section) || typeof item !== 'string' || item.length > 100) return 'Invalid ID'; continue; }
    const template = contentFields[section] as Record<string, unknown>;
    if (!Object.prototype.hasOwnProperty.call(template, key)) return `Unsupported field: ${key}`;
    const expected = template[key];
    if (Array.isArray(expected)) {
      if (!Array.isArray(item) || item.length > 100 || item.some(s => typeof s !== 'string' || s.length > 4000)) return `Invalid ${key}`;
    } else if (typeof item !== typeof expected) return `Invalid ${key}`;
    if (typeof item === 'string' && item.length > 20000) return `${key} is too long`;
    if (typeof expected === 'number' && (typeof item !== 'number' || !Number.isFinite(item) || item < 0)) return `Invalid ${key}`;
    if (key === 'status' && !['draft', 'published'].includes(item as string)) return 'Invalid publication status';
    if (['liveUrl', 'githubUrl', 'credentialUrl', 'linkedin', 'github'].includes(key) && item && !/^https?:\/\/[^\s]+$/i.test(item as string)) return `Use an HTTP(S) URL for ${key}`;
    if (['image', 'profileImage', 'logo', 'resumeUrl'].includes(key) && item && !/^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*)$/i.test(item as string)) return `Invalid file URL for ${key}`;
  }
  for (const key of requiredFields[section]) if (typeof record[key] !== 'string' || !(record[key] as string).trim()) return `${key} is required`;
  if (section === 'socials' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email as string)) return 'Invalid email';
  return null;
}
