import { NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { getDbData, saveDbData } from '@/lib/db';
export async function POST(request: Request) {
  if (!isAuthorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { section, ids } = await request.json();
    if (!['projects', 'certificates', 'achievements'].includes(section) || !Array.isArray(ids)) return NextResponse.json({ error: 'Invalid order' }, { status: 400 });
    const data = getDbData();
    const key = section as 'projects' | 'certificates' | 'achievements';
    const list = data[key];
    if (ids.length !== list.length || new Set(ids).size !== list.length || ids.some(id => !list.some(item => item.id === id))) return NextResponse.json({ error: 'Records changed. Refresh and try again.' }, { status: 409 });
    const sorted = ids.map(id => list.find(item => item.id === id)!);
    if (key === 'projects') sorted.forEach((item, index) => { (item as typeof data.projects[number]).order = index; });
    (data[key] as typeof sorted) = sorted;
    saveDbData(data);
    return NextResponse.json({ success: true });
  } catch { return NextResponse.json({ error: 'Unable to reorder records' }, { status: 500 }); }
}
