import { NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { getDbData } from '@/lib/db';
import { analyticsPage } from '@/lib/analytics';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  if (!isAuthorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const views = getDbData().views;
    return NextResponse.json({ totalViews: views?.count || 0, ...analyticsPage(views?.visits || [], new URL(request.url).searchParams) }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch { return NextResponse.json({ error: 'Unable to load visitor analytics' }, { status: 500 }); }
}
