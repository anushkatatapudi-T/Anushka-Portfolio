'use client';

import { GraduationCap, Calendar, Award, Check, BookOpen } from 'lucide-react';
import { parseAcademicGrade, parseAcademicDetails } from '@/lib/education';

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  specialization: string;
  startYear: string;
  endYear: string;
  grade: string;
  description: string;
  order: number;
}

interface EducationProps {
  education: EducationItem[];
}

export default function Education({ education }: EducationProps) {
  return <section id="education" className="py-20 relative">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
        <p className="eyebrow">Academic qualifications</p>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Education <span className="gradient-text">Timeline</span></h2>
        <p className="text-gray-400">A journey of learning, progress and academic achievement.</p>
      </div>
      <ol className="education-journey">
        {education.map(edu => {
          const { summary, years } = parseAcademicGrade(edu.grade);
          const { status, details } = parseAcademicDetails(edu.description);
          const performance = years.find(year => year.status === 'Completed' && year.cgpa);
          return <li key={edu.id} className="education-milestone">
            <article className="glass-panel rounded-2xl p-5 sm:p-7 space-y-6">
              <div className="education-overview">
                <div className="space-y-3 min-w-0">
                  <p className="eyebrow flex items-center gap-2"><Calendar size={14}/>{edu.startYear}–{edu.endYear}</p>
                  <h3 className="text-xl sm:text-2xl font-bold">{edu.institution}</h3>
                  <p className="font-semibold">{edu.degree}</p>
                  <p className="text-sm text-gray-400">{edu.specialization}</p>
                  {status && <p className="academic-status"><GraduationCap size={16}/>{status}</p>}
                </div>
                {performance ? <aside className="academic-performance" aria-label={performance.year === 1 ? 'First year academic performance' : `Year ${performance.year} academic performance`}>
                  <Award size={25} aria-hidden="true"/>
                  <p className="eyebrow mt-3">{performance.year === 1 ? 'First year CGPA' : `Year ${performance.year} CGPA`}</p>
                  <p className="academic-cgpa"><strong>{performance.cgpa}</strong><span>/10</span></p>
                  <p className="text-sm">Year {performance.year} completed</p>
                </aside> : null}
              </div>
              {summary && <p className="academic-standing whitespace-pre-line"><span className="eyebrow">Grade / standing</span><strong className="block text-lg mt-1">{summary}</strong></p>}
              {details && <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-line">{details}</p>}
              {years.length > 0 && <details className="academic-years" open>
                <summary className="font-semibold cursor-pointer">Year-wise academic progress</summary>
                <ol className="academic-year-list mt-5">{years.map(year => <li key={year.year} data-status={year.status}>
                  <span className="year-marker" aria-hidden="true">{year.status === 'Completed' ? <Check size={15}/> : year.status === 'Currently pursuing' ? <BookOpen size={15}/> : <Calendar size={15}/>}</span>
                  <div><h4 className="font-bold">Year {year.year}</h4><p className="text-sm text-gray-400">{year.status}</p></div>
                  {year.cgpa && <p className="font-semibold text-sm">CGPA: {year.cgpa}/10</p>}
                </li>)}</ol>
              </details>}
            </article>
          </li>;
        })}
      </ol>
    </div>
  </section>;
}
