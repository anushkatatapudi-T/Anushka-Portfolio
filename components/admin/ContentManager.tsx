'use client';
import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import ImageUploader from './ImageUploader';
import DeleteModal from './DeleteModal';
import { apiFetch, formatImgUrl } from '@/lib/api';
import { contentFields, ContentSection, requiredFields, singleton } from '@/lib/content';
import Modal from '@/components/Modal';
import { EducationDetailsEditor, EducationGradeEditor } from './EducationFields';
import { ArrowDown, ArrowUp, Edit, Eye, Plus, Trash2 } from 'lucide-react';

type RecordData = Record<string, any>;
const labels: Record<string, string> = { about: 'Profile & Currently Learning', socials: 'Social Links & Resume', certificates: 'Certifications', currentInterests: 'Currently learning topics (one per line)', fullDescription: 'Case study overview', learned: 'What I learned', visible: 'Published on portfolio', status: 'Publication status', icon: 'Technology icon (Lucide icon name)', resumeUrl: 'Resume PDF', startYear: 'Start year', endYear: 'End year', fullBio: 'Full biography', shortBio: 'Short biography', credentialUrl: 'Verification link' };
const label = (key: string) => labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
const images = ['image', 'profileImage', 'logo', 'resumeUrl'];
const multiline = ['description', 'shortDescription', 'fullDescription', 'fullBio', 'shortBio', 'contribution', 'caption'];

export default function ContentManager({ section }: { section: ContentSection }) {
  const [records, setRecords] = useState<RecordData[]>([]);
  const [editing, setEditing] = useState<RecordData | null>(null);
  const [preview, setPreview] = useState<RecordData | null>(null);
  const [deleting, setDeleting] = useState<RecordData | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [category, setCategory] = useState('all');
  const [busy, setBusy] = useState(false);
  const [uploads, setUploads] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const single = singleton(section);
  const defaults = contentFields[section] as RecordData;
  const supportsPublication = 'status' in defaults || 'visible' in defaults;
  const uploading = Object.values(uploads).some(Boolean);
  async function request(endpoint: string, options?: RequestInit) {
    const response = await apiFetch(endpoint, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Request failed');
    return data;
  }
  async function load() {
    const data = await request(`/api/portfolio/${section}`);
    const items = single ? [data] : data;
    if (!Array.isArray(items)) throw new Error('Unexpected server response');
    setRecords(items);
    if (single) setEditing(data);
  }
  useEffect(() => { load().catch(e => setError(e.message)).finally(() => setLoading(false)); }, [section]);
  async function perform(action: () => Promise<void>, message: string) {
    setBusy(true); setError(''); setNotice('');
    try { await action(); await load(); setNotice(message); }
    catch (e) { setError(e instanceof Error ? e.message : 'Network error. Please try again.'); }
    finally { setBusy(false); }
  }
  const published = (item: RecordData) => item.status ? item.status === 'published' : 'visible' in item ? item.visible : true;
  const title = (item: RecordData) => item.title || item.name || item.institution || item.organization || label(section);
  const filtered = records.filter(item => JSON.stringify(item).toLowerCase().includes(query.toLowerCase()) && (filter === 'all' || published(item) === (filter === 'published')) && (category === 'all' || item.category === category));
  async function move(item: RecordData, delta: number) {
    const index = records.findIndex(r => r.id === item.id);
    const next = [...records];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    await perform(async () => { await request('/api/admin/reorder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ section, ids: next.map(r => r.id) }) }); }, 'Display order saved.');
  }
  return <div className="flex min-h-screen bg-dark-bg text-gray-100">
    <Sidebar />
    <main className="flex-1 min-w-0 p-5 md:p-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4"><div><p className="eyebrow">Portfolio studio / Content</p><h1 className="text-3xl font-bold text-white">{label(section)}</h1><p className="text-sm text-gray-400 mt-2">{supportsPublication ? 'Save privately, preview, then publish when ready.' : 'Changes publish immediately after saving.'}</p></div>
        {!single && <button className="studio-button" disabled={loading || busy || uploading} onClick={() => setEditing({ ...defaults, ...('order' in defaults ? { order: Math.max(-1, ...records.map(r => r.order || 0)) + 1 } : {}) })}><Plus size={16} />Add {section === 'gallery' ? 'photograph' : 'record'}</button>}
      </header>
      <div aria-live="polite">{notice && <p className="notice">{notice}</p>}{error && <p role="alert" className="error-notice">{error}</p>}</div>
      {section === 'about' && <p className="text-sm text-gray-400">Currently Learning uses your existing interest topics. Progress values require a schema change.</p>}
      {loading ? <p role="status">Loading content…</p> : <>
        {editing && <form className="glass-panel rounded-3xl p-5 md:p-8 space-y-5" onSubmit={e => { e.preventDefault(); if (busy || uploading) return; perform(async () => { await request(`/api/portfolio/${section}`, { method: single || editing.id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(Object.entries(editing).map(([key, value]) => [key, Array.isArray(value) ? value.map((entry: string) => entry.trim()).filter(Boolean) : value]))) }); if (!single) setEditing(null); }, 'Content saved successfully.'); }}>
          <h2 className="text-xl font-bold">{single ? 'Edit details' : editing.id ? 'Edit record' : 'New record'}</h2>
          <div className="grid gap-5 md:grid-cols-2">
          {Object.entries(defaults).map(([key, value]) => <div key={key} className={multiline.includes(key) || Array.isArray(value) || (section === 'education' && key === 'grade') ? 'md:col-span-2' : ''}>
            {section === 'education' && key === 'grade' ? <EducationGradeEditor value={editing.grade || ''} onChange={grade => setEditing({ ...editing, grade })} /> : section === 'education' && key === 'description' ? <EducationDetailsEditor value={editing.description || ''} onChange={description => setEditing({ ...editing, description })} /> : images.includes(key) ? <ImageUploader value={editing[key] || ''} onChange={url => setEditing({ ...editing, [key]: url })} label={label(key)} onUploadingChange={value => setUploads(previous => ({ ...previous, [key]: value }))} allowPdf={key === 'resumeUrl' || section === 'certificates'} /> : <label className="block space-y-2 text-sm"><span>{label(key)}{requiredFields[section].includes(key) ? ' *' : ''}</span>
              {key === 'status' ? <select className="studio-input" value={editing[key]} onChange={e => setEditing({ ...editing, [key]: e.target.value })}><option value="draft">Draft</option><option value="published">Published</option></select>
              : typeof value === 'boolean' ? <input type="checkbox" checked={!!editing[key]} onChange={e => setEditing({ ...editing, [key]: e.target.checked })} />
              : Array.isArray(value) || multiline.includes(key) ? <textarea className="studio-input" rows={3} required={requiredFields[section].includes(key)} value={Array.isArray(value) ? (editing[key] || []).join('\n') : editing[key] || ''} placeholder={Array.isArray(value) ? 'One entry per line' : ''} onChange={e => setEditing({ ...editing, [key]: Array.isArray(value) ? e.target.value.split('\n') : e.target.value })} />
              : <input className="studio-input" required={requiredFields[section].includes(key)} type={typeof value === 'number' ? 'number' : key === 'email' ? 'email' : /Url$/.test(key) || ['linkedin', 'github'].includes(key) ? 'url' : 'text'} min={0} value={editing[key] ?? value} onChange={e => setEditing({ ...editing, [key]: typeof value === 'number' ? Number(e.target.value) : e.target.value })} />}
            </label>}
          </div>)}
          </div>
          <div className="flex flex-wrap gap-3"><button className="studio-button" disabled={busy || uploading}>{uploading ? 'Uploading…' : busy ? 'Saving…' : 'Save changes'}</button><button className="studio-secondary" type="button" onClick={() => setPreview(editing)}>Preview</button>{!single && <button className="studio-secondary" type="button" disabled={busy || uploading} onClick={() => setEditing(null)}>Cancel</button>}</div>
        </form>}
        {!single && <>
          <div className="flex flex-wrap gap-3"><input className="studio-input max-w-sm" aria-label="Search records" placeholder="Search records…" value={query} onChange={e => setQuery(e.target.value)} />{supportsPublication && <select className="studio-input w-auto" aria-label="Filter publication" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft / hidden</option></select>}{'category' in defaults && <select className="studio-input w-auto" aria-label="Filter category" value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{Array.from(new Set(records.map(r => r.category).filter(Boolean))).map(c => <option key={c}>{c}</option>)}</select>}</div>
          <p className="text-sm text-gray-400">{filtered.length} of {records.length} records</p>
          <div className="grid gap-3">{filtered.map(item => <article key={item.id} className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div><h2 className="font-bold">{title(item)}</h2><p className="text-sm text-gray-400">{item.category || item.type || item.position} · {published(item) ? 'Published' : 'Draft / hidden'}</p></div>
            <div className="flex flex-wrap gap-2">
              {['projects','certificates','achievements'].includes(section) && <><button type="button" aria-label={`Move ${title(item)} up`} className="studio-secondary" disabled={busy || records.indexOf(item) === 0} onClick={() => move(item, -1)}><ArrowUp size={16} /></button><button type="button" aria-label={`Move ${title(item)} down`} className="studio-secondary" disabled={busy || records.indexOf(item) === records.length-1} onClick={() => move(item, 1)}><ArrowDown size={16} /></button></>}
              <button className="studio-secondary" aria-label={`Preview ${title(item)}`} onClick={() => setPreview(item)}><Eye size={16} /></button>
              <button className="studio-secondary" aria-label={`Edit ${title(item)}`} disabled={busy || uploading} onClick={() => { setEditing({ ...item }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Edit size={16} /></button>
              <button className="studio-secondary" aria-label={`Delete ${title(item)}`} disabled={busy} onClick={() => setDeleting(item)}><Trash2 size={16} /></button>
            </div>
          </article>)}{filtered.length === 0 && <p className="glass-panel p-8 rounded-2xl">No matching records.</p>}</div>
        </>}
      </>}
      <DeleteModal isOpen={!!deleting} title={deleting ? title(deleting) : ''} loading={busy} onCancel={() => setDeleting(null)} onConfirm={() => perform(async () => { await request(`/api/portfolio/${section}?id=${encodeURIComponent(deleting!.id)}`, { method: 'DELETE' }); setDeleting(null); if (editing?.id === deleting?.id) setEditing(null); }, 'Record deleted.')} />
      {preview && <Modal title={`Preview — ${title(preview)}`} onClose={() => setPreview(null)}><p className="text-sm text-gray-400 mb-5">Unsaved preview · {published(preview) ? 'Published on save' : 'Private draft'}</p><dl className="space-y-4">{Object.entries(preview).filter(([key]) => key !== 'id').map(([key, value]) => <div key={key}><dt className="eyebrow">{label(key)}</dt><dd className="whitespace-pre-wrap break-words">{images.includes(key) && value ? /\.pdf$/i.test(value) ? <a href={formatImgUrl(value)} target="_blank" rel="noreferrer" className="underline">Open PDF preview</a> : <img src={formatImgUrl(value)} alt={label(key)} className="max-h-80 object-contain rounded-xl" /> : Array.isArray(value) ? value.join('\n') : String(value)}</dd></div>)}</dl></Modal>}
    </main>
  </div>;
}
