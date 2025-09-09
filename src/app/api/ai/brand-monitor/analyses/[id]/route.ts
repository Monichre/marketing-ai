import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { handleApiError, AuthenticationError, NotFoundError } from '@/lib/api-errors';

// GET /api/brand-monitor/analyses/[analysisId] - Get a specific analysis
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ analysisId: string }> }
) {
  try {
    const sessionResponse = await auth.api.getSession({
      headers: request.headers,
    });

    if (!sessionResponse?.user) {
      throw new AuthenticationError('Please log in to view this analysis');
    }

    const { analysisId } = await params;

    // Stubbed: return a placeholder analysis
    if (analysisId !== 'stub') {
      throw new NotFoundError('Analysis not found');
    }

    return NextResponse.json({ id: analysisId });
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE /api/brand-monitor/analyses/[analysisId] - Delete an analysis
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ analysisId: string }> }
) {
  try {
    const sessionResponse = await auth.api.getSession({
      headers: request.headers,
    });

    if (!sessionResponse?.user) {
      throw new AuthenticationError('Please log in to delete this analysis');
    }

    const { analysisId } = await params;

    // Stubbed: always succeed
    return NextResponse.json({ success: true, id: analysisId });
  } catch (error) {
    return handleApiError(error);
  }
}