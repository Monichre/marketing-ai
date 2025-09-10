import { NextResponse } from 'next/server'

// Temporarily disabled during deployment; returning 410 Gone
export async function DELETE() {
  return NextResponse.json(
    { success: false, error: 'Firegeo chat endpoint is temporarily disabled' },
    { status: 410 }
  )
}
