import { NextResponse } from 'next/server';
import { getDbData, saveDbData } from '@/lib/db';
import { createVisit } from '@/lib/analytics';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = getDbData();
    const count = data.views?.count || 0;
    return NextResponse.json({ count });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to retrieve views' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = getDbData();
    const currentCount = data.views?.count || 0;
    data.views = { ...data.views, count: currentCount + 1 };
    if (request.headers.get('dnt') !== '1' && request.headers.get('sec-gpc') !== '1') {
      data.views.visits = [...(data.views.visits || []), createVisit(request)];
    }
    saveDbData(data);
    return NextResponse.json({ count: data.views.count, success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to record view' }, { status: 500 });
  }
}
