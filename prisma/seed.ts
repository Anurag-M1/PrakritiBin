// Seed script for PrakritiBin Portal
// Run: bun run db:seed (or) node --import tsx prisma/seed.ts
import { db } from '../src/lib/db'

async function main() {
  console.log('Seeding PrakritiBin portal database...')

  // Wipe (optional — idempotent seed)
  await db.dailyLog.deleteMany()
  await db.pod.deleteMany()
  await db.pilot.deleteMany()
  await db.tender.deleteMany()
  await db.impactReport.deleteMany()

  // Create pilot
  const pilot = await db.pilot.create({
    data: {
      pilotCode: 'PILOT-3WARD',
      name: '3-Ward Validation Pilot',
      startDate: new Date('2026-07-01'),
      status: 'active',
      budgetInr: 320000,
      spentInr: 286500,
      wardCount: 3,
      podCount: 3,
      notes: 'Connaught Place + Lajpat Nagar + Sarita Vihar'
    }
  })

  // Create 12 pods across Delhi
  const podsData = [
    { code: 'PB-DEL-001', site: 'Connaught Place Market', type: 'market', ward: '76-N', district: 'Central', cap: 100, lat: 28.6315, lng: 77.2167, op: 'Ramesh Kumar', phone: '9810012345' },
    { code: 'PB-DEL-002', site: 'Lajpat Nagar Govt School', type: 'school', ward: '64-E', district: 'South', cap: 60, lat: 28.5677, lng: 77.2436, op: 'Sunita Sharma', phone: '9810023456' },
    { code: 'PB-DEL-003', site: 'Sarita Vihar DDA Colony', type: 'residential', ward: '82-S', district: 'South', cap: 80, lat: 28.5304, lng: 77.3024, op: 'Mohammed Irfan', phone: '9810034567' },
    { code: 'PB-DEL-004', site: 'Nehru Place Market', type: 'market', ward: '78-S', district: 'South', cap: 100, lat: 28.5494, lng: 77.2510 },
    { code: 'PB-DEL-005', site: 'Cyber Hub Gurgaon', type: 'commercial', ward: '85-SW', district: 'South-West', cap: 200, lat: 28.4949, lng: 77.0890 },
    { code: 'PB-DEL-006', site: 'India Gate Lawns', type: 'public', ward: '11-C', district: 'Central', cap: 100, lat: 28.6129, lng: 77.2295 },
    { code: 'PB-DEL-007', site: 'MCD Ward Office Karol Bagh', type: 'municipal', ward: '85-N', district: 'Central', cap: 50, lat: 28.6519, lng: 77.1909 },
    { code: 'PB-DEL-008', site: 'Azadpur Mandi', type: 'market', ward: '20-N', district: 'North', cap: 250, lat: 28.6960, lng: 77.1930 },
    { code: 'PB-DEL-009', site: 'GD Goenka School Vasant Kunj', type: 'school', ward: '82-S', district: 'South', cap: 70, lat: 28.5245, lng: 77.1580 },
    { code: 'PB-DEL-010', site: 'Rohini Sector 7 RWA', type: 'residential', ward: '36-NW', district: 'North-West', cap: 80, lat: 28.7325, lng: 77.0870 },
    { code: 'PB-DEL-011', site: 'Saket District Centre', type: 'commercial', ward: '80-S', district: 'South', cap: 150, lat: 28.5245, lng: 77.2060 },
    { code: 'PB-DEL-012', site: 'Lodhi Garden Public Space', type: 'public', ward: '11-C', district: 'Central', cap: 60, lat: 28.5918, lng: 77.2273 }
  ]

  for (const p of podsData) {
    const installedDate = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000)
    const totalWaste = Math.floor(p.cap * (15 + Math.random() * 20))   // 15-35 days × capacity
    const totalLarvae = totalWaste * 0.18
    const totalFrass = totalWaste * 0.25
    const totalCo2 = totalWaste * 0.19
    const totalRev = totalLarvae * 50 + totalFrass * 30
    const pod = await db.pod.create({
      data: {
        podCode: p.code,
        siteName: p.site,
        siteType: p.type,
        ward: p.ward,
        district: p.district,
        capacityKgDay: p.cap,
        installedDate,
        status: Math.random() > 0.15 ? 'active' : (Math.random() > 0.5 ? 'maintenance' : 'idle'),
        operatorName: p.op || null,
        operatorPhone: p.phone || null,
        lat: p.lat,
        lng: p.lng,
        totalWasteKg: totalWaste,
        totalLarvaeKg: totalLarvae,
        totalFrassKg: totalFrass,
        totalCo2Avoided: totalCo2,
        totalRevenueInr: totalRev
      }
    })

    // Create 7 days of daily logs
    for (let d = 6; d >= 0; d--) {
      const date = new Date()
      date.setDate(date.getDate() - d)
      const wasteInput = Math.floor(p.cap * (0.7 + Math.random() * 0.4))
      const larvae = wasteInput * 0.18
      const frass = wasteInput * 0.25
      const co2 = wasteInput * 0.19
      const rev = larvae * 50 + frass * 30
      await db.dailyLog.create({
        data: {
          podId: pod.id,
          date,
          wasteInputKg: wasteInput,
          larvaeHarvestedKg: larvae,
          frassCollectedKg: frass,
          revenueInr: rev,
          co2AvoidedKg: co2,
          operatorNotes: ''
        }
      })
    }
  }

  // Create tender
  await db.tender.create({
    data: {
      tenderCode: 'NDMC-BSF-2026-01',
      title: 'Supply, Installation & Commissioning of 250 PrakritiBin Pods across NDMC Wards',
      description: 'Tender for 250 BSF bioconversion pods with 5-year AMC. Includes operator training and impact reporting.',
      podCount: 250,
      valueInr: 15000000,
      status: 'published',
      publishDate: new Date('2026-09-15'),
      closeDate: new Date('2026-10-30')
    }
  })

  // Create impact report
  await db.impactReport.create({
    data: {
      reportCode: 'RPT-2026-Q3',
      period: '2026-Q3',
      totalPods: 12,
      totalWasteKg: 18450,
      totalLarvaeKg: 3321,
      totalFrassKg: 4612,
      totalCo2Avoided: 3505,
      totalRevenueInr: 292530,
      totalSavingsInr: 1752000,
      notes: 'Pilot phase Q3-2026. Validated 8-month payback. Ready for scale-up.'
    }
  })

  const podCount = await db.pod.count()
  const logCount = await db.dailyLog.count()
  console.log(`✓ Seeded ${podCount} pods, ${logCount} daily logs, 1 pilot, 1 tender, 1 report.`)
}

main()
  .then(() => process.exit(0))
  .catch(e => { console.error(e); process.exit(1) })
