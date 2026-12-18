// Year-wise results stay as readable text in the existing grade field.
// Unrecognized/legacy grade text is preserved as the summary.
export interface AcademicYear {
  year: number;
  status: 'Completed' | 'Currently pursuing' | 'Upcoming';
  cgpa: string;
}
export function parseAcademicGrade(grade: string) {
  const summary: string[] = [];
  const years: AcademicYear[] = [];
  for (const line of grade.split(/\r?\n/)) {
    const match = line.trim().match(/^Year (\d+): (Completed|Currently pursuing|Upcoming)(?:; CGPA: (\d+(?:\.\d+)?)\/10)?$/);
    if (match && !years.some(item => item.year === Number(match[1]))) {
      years.push({ year: Number(match[1]), status: match[2] as AcademicYear['status'], cgpa: match[3] || '' });
    } else summary.push(line);
  }
  return { summary: summary.join('\n'), years: years.sort((a,b) => a.year-b.year) };
}
export function formatAcademicGrade(summary: string, years: AcademicYear[]) {
  return [summary, ...[...years].sort((a,b) => a.year-b.year).map(item => `Year ${item.year}: ${item.status}${item.cgpa ? `; CGPA: ${item.cgpa}/10` : ''}`)].filter(Boolean).join('\n');
}
export function parseAcademicDetails(description: string) {
  const lines = description.split(/\r?\n/);
  const statusIndex = lines.findIndex(line => /^Current status:/i.test(line));
  return {
    status: statusIndex < 0 ? '' : lines[statusIndex].replace(/^Current status:\s*/i, ''),
    details: lines.filter((_, index) => index !== statusIndex).join('\n'),
  };
}
export function formatAcademicDetails(details: string, status: string) {
  return [details, status ? `Current status: ${status}` : ''].filter(Boolean).join('\n');
}
