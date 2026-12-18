import { NextResponse } from 'next/server';
import { allowRequest } from '@/lib/rate-limit';
import { getDbData, saveDbData } from '@/lib/db';

export async function POST(request: Request) {
  if (!allowRequest('contact', request, 5, 60000)) return NextResponse.json({ error: 'Too many messages. Try again in a minute.' }, { status: 429 });
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if ([name, email, subject, message].some(value => typeof value !== 'string' || !value.trim()) || name.length > 200 || email.length > 254 || subject.length > 300 || message.length > 10000 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Provide a name, valid email, subject and message within the allowed lengths' },
        { status: 400 }
      );
    }

    const data = getDbData();
    if (!data.messages) {
      data.messages = [];
    }

    const newMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
      read: false,
    };

    data.messages.unshift(newMessage);
    saveDbData(data);

    return NextResponse.json({ success: true, message: 'Message sent successfully!' });
  } catch (error) {
    console.error('Contact API Error:', error);
    return NextResponse.json(
      { error: 'Failed to process message submission' },
      { status: 500 }
    );
  }
}
