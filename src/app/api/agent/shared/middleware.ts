import { NextRequest, NextResponse } from 'next/server';

type Handler = (req: NextRequest, ctx: any) => Promise<NextResponse> | NextResponse;

export function createApiHandler(_opts: any) {
  return (handler: Handler) => handler;
}

