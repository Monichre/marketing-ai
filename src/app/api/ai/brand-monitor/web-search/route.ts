import { NextResponse } from 'next/server'

// Temporarily disabled during deployment; returning 410 Gone
export async function POST() {
  return NextResponse.json(
    { success: false, error: 'Brand monitor web-search endpoint is temporarily disabled' },
    { status: 410 }
  )
}
