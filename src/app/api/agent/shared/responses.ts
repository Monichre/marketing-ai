import { NextResponse } from 'next/server';

export class ValidationError extends Error {}
export class ExternalServiceError extends Error {
  service: string;
  constructor(message: string, service: string) {
    super(message);
    this.service = service;
  }
}

export function successResponse(data: any, message = 'ok') {
  return NextResponse.json({ data, message });
}

