// GET /api/report       — Generate implementation report (JSON)
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const period = searchParams.get('period') || `${new Date().getFullYear()}-Q${Math.ceil((new Date().getMonth() + 1) / 3)}`

  const pods = await db.pod.findMany()
  const dailyLogs = await db.dailyLog.findMany({
    where: { date: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } }
  })

  const totalWaste = pods.reduce((s, p) => s + p.totalWasteKg, 0)
  const totalLarvae = pods.reduce((s, p) => s + p.totalLarvaeKg, 0)
  const totalFrass = pods.reduce((s, p) => s + p.totalFrassKg, 0)
  const totalCo2 = pods.reduce((s, p) => s + p.totalCo2Avoided, 0)
  const totalRev = pods.reduce((s, p) => s + p.totalRevenueInr, 0)
  const totalSavings = totalWaste * 95

  const bySiteType = pods.reduce((acc, p) => {
    if (!acc[p.siteType]) acc[p.siteType] = { pods: 0, wasteKg: 0, revenueInr: 0 }
    acc[p.siteType].pods += 1
    acc[p.siteType].wasteKg += p.totalWasteKg
    acc[p.siteType].revenueInr += p.totalRevenueInr
    return acc
  }, {} as Record<string, { pods: number; wasteKg: number; revenueInr: number }>)

  const report = {
    reportCode: `RPT-${period.replace('-', '-')}-${Date.now().toString().slice(-6)}`,
    period,
    generatedAt: new Date().toISOString(),
    executiveSummary: `This report covers ${pods.length} PrakritiBin pods operational across Delhi NCR during ${period}. Cumulatively, ${totalWaste.toLocaleString('en-IN')} kg of food waste was diverted from landfill, generating ₹${totalRev.toLocaleString('en-IN')} in revenue (larvae + frass) and saving the Government approximately ₹${totalSavings.toLocaleString('en-IN')} in landfill costs. ${totalCo2.toLocaleString('en-IN')} kg of CO2-equivalent emissions were avoided.`,
    metrics: {
      totalPods: pods.length,
      totalWasteKg: totalWaste,
      totalLarvaeKg: totalLarvae,
      totalFrassKg: totalFrass,
      totalCo2AvoidedKg: totalCo2,
      totalRevenueInr: totalRev,
      totalSavingsInr: totalSavings,
      co2EquivalentCarsOffRoad: Math.round(totalCo2 / 4600)
    },
    bySiteType,
    dailyLogCount: dailyLogs.length,
    topPodsByWaste: [...pods]
      .sort((a, b) => b.totalWasteKg - a.totalWasteKg)
      .slice(0, 5)
      .map(p => ({ podCode: p.podCode, site: p.siteName, wasteKg: p.totalWasteKg, revenueInr: p.totalRevenueInr })),
    pilotStatus: '3-Ward Validation Pilot in progress. 8-month payback validated. Ready for scale-up.',
    nextSteps: [
      'Approve Rs 77 Cr scale-up budget for city-wide 11,000-pod deployment',
      'Issue site-identification circulars to MCD, NDMC, DPCC, Education Dept',
      'File Indian Patent Office process patent within 60 days',
      'Tender 250-pod lot by October 2026'
    ]
  }

  return NextResponse.json({ ok: true, data: report })
}
