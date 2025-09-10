import { NextResponse } from 'next/server'

// Temporarily disabled during deployment; returning 410 Gone
export async function GET() {
  return NextResponse.json(
    { success: false, error: 'Indexes endpoint is temporarily disabled' },
    { status: 410 }
  )
}

export async function POST() {
  return NextResponse.json(
    { success: false, error: 'Indexes endpoint is temporarily disabled' },
    { status: 410 }
  )
}

export async function DELETE() {
  return NextResponse.json(
    { success: false, error: 'Indexes endpoint is temporarily disabled' },
    { status: 410 }
  )
}
