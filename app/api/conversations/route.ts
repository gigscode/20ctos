import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'The 20 Conversations offer is now closed. Please request the free workbook on the home page.' },
    { status: 410 },
  )
}
