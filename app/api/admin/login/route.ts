import { NextResponse } from 'next/server';
import { allowRequest } from '@/lib/rate-limit';
import { verifyAdminPassword, createAdminToken } from '@/lib/auth';

export async function POST(request: Request) {
  if (!allowRequest('login', request, 10, 15 * 60 * 1000)) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  if (!process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return NextResponse.json({ error: 'Administrator login is not configured on this server.' }, { status: 503 });
  try {
    const { password } = await request.json();
    if (!password || !verifyAdminPassword(password)) {
      return NextResponse.json({ error: 'Invalid administrator password' }, { status: 401 });
    }

    const token = createAdminToken();
    const response = NextResponse.json({ success: true, message: 'Authentication successful' });
    
    // Set HTTP-only secure session cookie
    response.cookies.set({
      name: 'admin_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
