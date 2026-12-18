'use client';
import { AcademicYear, formatAcademicDetails, formatAcademicGrade, parseAcademicDetails, parseAcademicGrade } from '@/lib/education';

export function EducationGradeEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { summary, years } = parseAcademicGrade(value);
  const update = (index: number, patch: Partial<AcademicYear>) => onChange(formatAcademicGrade(summary, years.map((item, i) => i === index ? { ...item, ...patch } : item)));
  const nextYear = Array.from({ length: 8 }, (_, i) => i+1).find(year => !years.some(item => item.year === year));
  return <fieldset className="space-y-4"><legend className="font-semibold text-sm">Grades & year-wise CGPA</legend>
    <label className="block text-sm space-y-2"><span>Overall grade / standing (optional)</span><textarea className="studio-input" rows={2} value={summary} onChange={e => onChange(formatAcademicGrade(e.target.value, years))} /></label>
    {years.map((item,index) => <fieldset className="rounded-xl border border-white/10 p-4 space-y-3" key={item.year}><legend className="text-sm font-semibold px-2">Year {item.year}</legend>
      <label className="block text-sm space-y-2"><span>Year {item.year} status</span><select className="studio-input" value={item.status} onChange={e => update(index, { status: e.target.value as AcademicYear['status'] })}><option>Completed</option><option>Currently pursuing</option><option>Upcoming</option></select></label>
      <label className="block text-sm space-y-2"><span>Year {item.year} CGPA (out of 10, optional)</span><input className="studio-input" type="number" min="0" max="10" step="0.01" inputMode="decimal" value={item.cgpa} onChange={e => update(index, { cgpa: e.target.value })} /></label>
      <button type="button" className="studio-secondary" onClick={() => onChange(formatAcademicGrade(summary, years.filter((_, i) => i !== index)))}>Remove Year {item.year} result</button>
    </fieldset>)}
    {nextYear && <button type="button" className="studio-secondary" onClick={() => onChange(formatAcademicGrade(summary, [...years, { year: nextYear, status: 'Upcoming', cgpa: '' }]))}>Add Year {nextYear} result</button>}
    <p className="text-xs text-gray-400">Year-wise results are saved in the existing grade field. Leave CGPA blank until a result is available.</p>
  </fieldset>;
}
export function EducationDetailsEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { details, status } = parseAcademicDetails(value);
  return <div className="space-y-4">
    <label className="block text-sm space-y-2"><span>Current academic status</span><input className="studio-input" value={status} onChange={e => onChange(formatAcademicDetails(details, e.target.value))} /></label>
    <label className="block text-sm space-y-2"><span>Academic details</span><textarea className="studio-input" rows={4} value={details} onChange={e => onChange(formatAcademicDetails(e.target.value, status))} /></label>
  </div>;
}
