// GET /api/pilots       — list pilots
// POST /api/pilots      — create pilot
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const pilots = await db.pilot.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ ok: true, count: pilots.length, data: pilots })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const required = ['pilotCode', 'name', 'startDate', 'budgetInr', 'wardCount', 'podCount']
  for (const f of required) {
    if (body[f] === undefined)
      return NextResponse.json({ ok: false, error: `Missing field: ${f}` }, { status: 400 })
  }

  const existing = await db.pilot.findUnique({ where: { pilotCode: body.pilotCode } })
  if (existing)
    return NextResponse.json({ ok: false, error: 'pilotCode already exists' }, { status: 409 })

  const pilot = await db.pilot.create({
    data: {
      pilotCode: body.pilotCode,
      name: body.name,
      startDate: new Date(body.startDate),
      endDate: body.endDate ? new Date(body.endDate) : null,
      status: body.status || 'planned',
      budgetInr: parseInt(body.budgetInr),
      wardCount: parseInt(body.wardCount),
      podCount: parseInt(body.podCount),
      notes: body.notes || null
    }
  })
  return NextResponse.json({ ok: true, data: pilot }, { status: 201 })
}
