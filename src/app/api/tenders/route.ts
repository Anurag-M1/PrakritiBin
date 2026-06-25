// GET /api/tenders    — list tenders
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const tenders = await db.tender.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ ok: true, count: tenders.length, data: tenders })
}
