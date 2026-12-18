import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getDbData, saveDbData } from './db';
import { isAuthorized } from './auth';
import { publicPortfolio } from './public-data';
import { contentFields, ContentSection, singleton, validateContent } from './content';

export function contentApi(section: ContentSection) {
  return {
    async GET() {
      const data = getDbData();
      return NextResponse.json(isAuthorized() ? data[section] : publicPortfolio(data)[section], { headers: { 'Cache-Control': 'private, no-store' } });
    },
    async POST(request: Request) { return mutate('POST', request); },
    async PUT(request: Request) { return mutate('PUT', request); },
    async DELETE(request: Request) { return mutate('DELETE', request); },
  };
  async function mutate(method: string, request: Request) {
    if (!isAuthorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      if (singleton(section) && method !== 'PUT') return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
      const body = method === 'DELETE' ? null : await request.json();
      const data = getDbData();
      // No awaits between read and atomic save: prevent lost updates within this process.
      const database = data as unknown as Record<string, any>;
      if (method === 'DELETE') {
        const id = new URL(request.url).searchParams.get('id');
        if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
        const index = database[section].findIndex((item: any) => item.id === id);
        if (index < 0) return NextResponse.json({ error: 'Item not found' }, { status: 404 });
        database[section].splice(index, 1);
        saveDbData(data);
        return NextResponse.json({ success: true });
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Expected a record' }, { status: 400 });
      const previous = singleton(section) ? database[section] : database[section].find((item: any) => item.id === body.id);
      if (method === 'PUT' && !previous) return NextResponse.json({ error: 'Item not found' }, { status: 404 });
      if (method === 'POST' && body.id && previous) return NextResponse.json({ error: 'Duplicate ID' }, { status: 409 });
      const item = { ...(previous || contentFields[section]), ...body };
      const error = validateContent(section, item);
      if (error) return NextResponse.json({ error }, { status: 400 });
      if (singleton(section)) database[section] = item;
      else if (method === 'POST') { item.id = randomUUID(); database[section].push(item); }
      else database[section][database[section].findIndex((entry: any) => entry.id === item.id)] = item;
      saveDbData(data);
      return NextResponse.json(item);
    } catch (error) {
      return NextResponse.json({ error: error instanceof SyntaxError ? 'Invalid JSON' : 'Unable to save content. Check server storage availability.' }, { status: error instanceof SyntaxError ? 400 : 500 });
    }
  }
}
