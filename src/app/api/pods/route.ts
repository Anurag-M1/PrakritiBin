// GET /api/pods         — list all pods
// POST /api/pods        — create new pod (from pilot planner form)
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const siteType = searchParams.get('siteType')
  const status = searchParams.get('status')

  const where: Record<string, unknown> = {}
  if (siteType) where.siteType = siteType
  if (status) where.status = status

  const pods = await db.pod.findMany({ where, orderBy: { podCode: 'asc' } })
  return NextResponse.json({ ok: true, count: pods.length, data: pods })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const required = ['podCode', 'siteName', 'siteType', 'ward', 'district', 'capacityKgDay']
  for (const f of required) {
    if (!body[f]) return NextResponse.json({ ok: false, error: `Missing field: ${f}` }, { status: 400 })
  }

  const existing = await db.pod.findUnique({ where: { podCode: body.podCode } })
  if (existing) return NextResponse.json({ ok: false, error: 'podCode already exists' }, { status: 409 })

  const pod = await db.pod.create({
    data: {
      podCode: body.podCode,
      siteName: body.siteName,
      siteType: body.siteType,
      ward: body.ward,
      district: body.district,
      capacityKgDay: parseInt(body.capacityKgDay),
      operatorName: body.operatorName || null,
      operatorPhone: body.operatorPhone || null,
      lat: body.lat || null,
      lng: body.lng || null,
      status: body.status || 'active'
    }
  })
  return NextResponse.json({ ok: true, data: pod }, { status: 201 })
}
