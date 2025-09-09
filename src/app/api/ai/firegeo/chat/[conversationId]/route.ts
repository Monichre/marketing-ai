import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { handleApiError, AuthenticationError, NotFoundError } from '@/lib/api-errors';

// DELETE /api/chat/[conversationId] - Delete a conversation
export async function DELETE(
  request: NextRequest,
  { params }: { params: { conversationId: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      throw new AuthenticationError('Please log in to manage conversations');
    }

    const { conversationId } = params;

    // Stubbed: Assume it exists and is deleted

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}