import { NextResponse } from 'next/server';

export function successResponse(data: any, message = 'ok', status = 200) {
  return NextResponse.json({ data, message }, { status });
}

export function createdResponse(data: any, message = 'created') {
  return successResponse(data, message, 201);
}

export function errorResponse(message: string, status = 500) {
  return NextResponse.json({ error: message }, { status });
}

export function notFoundResponse(message = 'Not found') {
  return errorResponse(message, 404);
}

export function streamingResponse(stream: ReadableStream) {
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}

export function withErrorHandling<T extends (...args: any[]) => Promise<Response>>(handler: T) {
  return async (...args: Parameters<T>) => {
    try {
      return await handler(...args);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Internal error';
      return errorResponse(message, 500);
    }
  };
}