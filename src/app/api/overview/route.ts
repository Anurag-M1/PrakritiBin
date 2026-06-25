// GET /api/overview  — Portal-wide stats for the dashboard hero
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const pods = await db.pod.findMany()
    const totalPods = pods.length
    const activePods = pods.filter(p => p.status === 'active').length
    const totalWaste = pods.reduce((s, p) => s + p.totalWasteKg, 0)
    const totalLarvae = pods.reduce((s, p) => s + p.totalLarvaeKg, 0)
    const totalFrass = pods.reduce((s, p) => s + p.totalFrassKg, 0)
    const totalCo2 = pods.reduce((s, p) => s + p.totalCo2Avoided, 0)
    const totalRev = pods.reduce((s, p) => s + p.totalRevenueInr, 0)
    const totalSavings = totalWaste * 95   // ₹95/kg landfill cost saved

    const bySiteType = pods.reduce((acc, p) => {
      acc[p.siteType] = (acc[p.siteType] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const byDistrict = pods.reduce((acc, p) => {
      acc[p.district] = (acc[p.district] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return NextResponse.json({
      ok: true,
      data: {
        totalPods,
        activePods,
        totalWasteKg: totalWaste,
        totalLarvaeKg: totalLarvae,
        totalFrassKg: totalFrass,
        totalCo2AvoidedKg: totalCo2,
        totalRevenueInr: totalRev,
        totalSavingsInr: totalSavings,
        co2EquivalentCarsOffRoad: Math.round(totalCo2 / 4600),
        bySiteType,
        byDistrict,
      }
    })
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 })
  }
}
