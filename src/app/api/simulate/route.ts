// GET /api/simulate  — Waste reduction simulation
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const pods = parseInt(searchParams.get('pods') || '100')
  const days = parseInt(searchParams.get('days') || '30')

  if (isNaN(pods) || pods < 1 || pods > 50000)
    return NextResponse.json({ ok: false, error: 'pods must be 1-50000' }, { status: 400 })
  if (isNaN(days) || days < 1 || days > 3650)
    return NextResponse.json({ ok: false, error: 'days must be 1-3650' }, { status: 400 })

  const wastePerPodPerDay = 100
  const larvaeRatio = 0.18
  const frassRatio = 0.25
  const co2PerKg = 0.19
  const larvaePricePerKg = 50
  const frassPricePerKg = 30
  const landfillCostPerKg = 95
  const carbonCreditPerKg = 0.25

  const totalWaste = pods * wastePerPodPerDay * days
  const totalLarvae = totalWaste * larvaeRatio
  const totalFrass = totalWaste * frassRatio
  const totalCo2 = totalWaste * co2PerKg
  const larvaeRev = totalLarvae * larvaePricePerKg
  const frassRev = totalFrass * frassPricePerKg
  const carbonRev = totalCo2 * carbonCreditPerKg
  const totalRev = larvaeRev + frassRev + carbonRev
  const savings = totalWaste * landfillCostPerKg
  const capex = pods * 52000
  const opex = pods * 7200 * (days / 365)
  const netBenefit = totalRev + savings - capex - opex
  const roiPct = (netBenefit / capex) * 100
  const breakEvenDays = capex / ((totalRev + savings) / days)

  const timeSeries: Array<{ day: number; wasteKg: number; revenueInr: number; co2AvoidedKg: number }> = []
  if (days <= 30) {
    for (let d = 1; d <= days; d++) {
      timeSeries.push({
        day: d,
        wasteKg: pods * wastePerPodPerDay * d,
        revenueInr: pods * wastePerPodPerDay * d * (larvaeRatio * larvaePricePerKg + frassRatio * frassPricePerKg),
        co2AvoidedKg: pods * wastePerPodPerDay * d * co2PerKg
      })
    }
  } else {
    const step = Math.ceil(days / 30)
    for (let d = step; d <= days; d += step) {
      timeSeries.push({
        day: d,
        wasteKg: pods * wastePerPodPerDay * d,
        revenueInr: pods * wastePerPodPerDay * d * (larvaeRatio * larvaePricePerKg + frassRatio * frassPricePerKg),
        co2AvoidedKg: pods * wastePerPodPerDay * d * co2PerKg
      })
    }
  }

  return NextResponse.json({
    ok: true,
    inputs: { pods, days },
    data: {
      totalWasteKg: totalWaste,
      totalLarvaeKg: totalLarvae,
      totalFrassKg: totalFrass,
      totalCo2AvoidedKg: totalCo2,
      co2EquivalentCarsOffRoad: Math.round(totalCo2 / 4600),
      larvaeRevenueInr: larvaeRev,
      frassRevenueInr: frassRev,
      carbonCreditRevenueInr: carbonRev,
      totalRevenueInr: totalRev,
      govtSavingsInr: savings,
      capexInr: capex,
      opexInr: opex,
      netBenefitInr: netBenefit,
      roiPct: Math.round(roiPct * 10) / 10,
      breakEvenDays: Math.round(breakEvenDays),
      timeSeries
    }
  })
}
