import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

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
      analysis: {
        strengths: ['Strong brand recognition', 'Innovative products'],
        weaknesses: ['Limited market presence in Asia'],
        opportunities: ['Expanding AI market', 'Partnership opportunities'],
        threats: ['Increased competition', 'Economic uncertainty']
      }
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
      analysis: {
        strengths: ['Agile development', 'Customer-centric approach'],
        weaknesses: ['Limited brand awareness', 'Small team size'],
        opportunities: ['Growing SaaS market', 'Remote work trend'],
        threats: ['Large enterprise competitors', 'Market saturation']
      }
    }
  }
];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    });
    
    const userId = session?.user?.id;
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const analysis = mockAnalyses.find(
      a => a.id === params.id && a.userId === userId
    );

    if (!analysis) {
      return NextResponse.json(
        { error: 'Brand analysis not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Error fetching brand analysis:', error);
    return NextResponse.json(
      { error: 'Failed to fetch brand analysis' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    });
    
    const userId = session?.user?.id;
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const analysisIndex = mockAnalyses.findIndex(
      a => a.id === params.id && a.userId === userId
    );

    if (analysisIndex === -1) {
      return NextResponse.json(
        { error: 'Brand analysis not found' },
        { status: 404 }
      );
    }

    // In a real implementation, you would delete from the database
    mockAnalyses.splice(analysisIndex, 1);

    return NextResponse.json({ message: 'Brand analysis deleted successfully' });
  } catch (error) {
    console.error('Error deleting brand analysis:', error);
    return NextResponse.json(
      { error: 'Failed to delete brand analysis' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    });
    
    const userId = session?.user?.id;
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const analysisIndex = mockAnalyses.findIndex(
      a => a.id === params.id && a.userId === userId
    );

    if (analysisIndex === -1) {
      return NextResponse.json(
        { error: 'Brand analysis not found' },
        { status: 404 }
      );
    }

    // Update the analysis (mock implementation)
    mockAnalyses[analysisIndex] = {
      ...mockAnalyses[analysisIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json(mockAnalyses[analysisIndex]);
  } catch (error) {
    console.error('Error updating brand analysis:', error);
    return NextResponse.json(
      { error: 'Failed to update brand analysis' },
      { status: 500 }
    );
  }
}