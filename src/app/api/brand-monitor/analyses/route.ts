import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { z } from 'zod';

// Mock data for now - replace with actual database integration
const mockAnalyses = [
  {
    id: '1',
    userId: 'user_123',
    companyName: 'TechCorp Inc',
    url: 'https://techcorp.com',
    industry: 'Technology',
    createdAt: new Date('2024-01-15').toISOString(),
    updatedAt: new Date('2024-01-15').toISOString(),
    status: 'completed',
    results: {
      visibilityScore: 85,
      competitors: ['CompetitorA', 'CompetitorB'],
      brandSentiment: 'positive',
    }
  },
  {
    id: '2',
    userId: 'user_123',
    companyName: 'StartupXYZ',
    url: 'https://startupxyz.com',
    industry: 'SaaS',
    createdAt: new Date('2024-01-10').toISOString(),
    updatedAt: new Date('2024-01-10').toISOString(),
    status: 'completed',
    results: {
      visibilityScore: 72,
      competitors: ['CompetitorC', 'CompetitorD'],
      brandSentiment: 'neutral',
    }
  }
];

const CreateAnalysisSchema = z.object({
  companyName: z.string().min(1),
  url: z.string().url(),
  industry: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    });
    
    const userId = session?.user?.id;
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Filter analyses for the current user
    const userAnalyses = mockAnalyses.filter(analysis => analysis.userId === userId);
    
    return NextResponse.json(userAnalyses);
  } catch (error) {
    console.error('Error fetching brand analyses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch brand analyses' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    });
    
    const userId = session?.user?.id;
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = CreateAnalysisSchema.parse(body);

    // Create new analysis (mock implementation)
    const newAnalysis = {
      id: Date.now().toString(),
      userId,
      ...validatedData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'pending',
      results: null,
    };

    // In a real implementation, you would:
    // 1. Save to database
    // 2. Queue for processing
    // 3. Return the created record

    return NextResponse.json(newAnalysis, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating brand analysis:', error);
    return NextResponse.json(
      { error: 'Failed to create brand analysis' },
      { status: 500 }
    );
  }
}