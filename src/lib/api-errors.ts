import { NextResponse } from 'next/server';

export class AuthenticationError extends Error {}
export class NotFoundError extends Error {}
export class ValidationError extends Error {
  details?: any;
  constructor(message: string, details?: any) {
    super(message); this.details = details;
  }
}
export class ExternalServiceError extends Error {
  service: string;
  statusCode = 502;
  constructor(message: string, service: string) { super(message); this.service = service; }
}
export class InsufficientCreditsError extends Error {
  creditsRequired: number;
  creditsAvailable: number;
  statusCode = 402;
  code = 'INSUFFICIENT_CREDITS';
  constructor(message: string, creditsRequired: number, creditsAvailable: number) {
    super(message);
    this.creditsRequired = creditsRequired;
    this.creditsAvailable = creditsAvailable;
  }
}

export function handleApiError(error: any) {
  if (error instanceof AuthenticationError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
  if (error instanceof NotFoundError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }
  if (error instanceof ValidationError) {
    return NextResponse.json({ error: error.message, details: error.details }, { status: 400 });
  }
  if (error instanceof ExternalServiceError) {
    return NextResponse.json({ error: error.message, service: error.service }, { status: error.statusCode });
  }
  if (error instanceof InsufficientCreditsError) {
    return NextResponse.json({ error: error.message, code: error.code, creditsRequired: error.creditsRequired, creditsAvailable: error.creditsAvailable }, { status: error.statusCode });
  }
  return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
}

