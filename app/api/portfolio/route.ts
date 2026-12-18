import { NextResponse } from 'next/server';
import { getDbData } from '@/lib/db';
import { publicPortfolio } from '@/lib/public-data';
export const dynamic = 'force-dynamic';
export async function GET() {
 try { return NextResponse.json(publicPortfolio(getDbData()), { headers: { 'Cache-Control': 'no-store' } }); }
 catch { return NextResponse.json({ error: 'Unable to read portfolio' }, { status: 500 }); }
}
