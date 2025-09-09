import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

// POST /api/chat/feedback - Submit feedback for a message
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { messageId, helpful, rating, feedback } = await request.json();

    if (!messageId) {
      return NextResponse.json({ error: 'Message ID required' }, { status: 400 });
    }

    // Stubbed: accept feedback without persistence
    return NextResponse.json({
      messageId,
      userId: session.user.id,
      rating: rating || (helpful === true ? 5 : helpful === false ? 1 : null),
      feedback: feedback || null,
      stub: true,
    });
  } catch (error: any) {
    console.error('Feedback POST error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}