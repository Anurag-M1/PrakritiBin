'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { toast } from 'sonner'
import {
  Leaf, Recycle, MapPin, Calculator, FileText, Building2, TrendingUp, Activity,
  IndianRupee, Cloud, Factory, Phone, ArrowRight, Sparkles, CheckCircle2, Clock,
  Users, Trash2, Beaker, Scale, Banknote, ChartBar, ChartLine
} from 'lucide-react'

interface Overview {
  totalPods: number
  activePods: number
  totalWasteKg: number
  totalLarvaeKg: number
  totalFrassKg: number
  totalCo2AvoidedKg: number
  totalRevenueInr: number
  totalSavingsInr: number
  co2EquivalentCarsOffRoad: number
  bySiteType: Record<string, number>
  byDistrict: Record<string, number>
}

interface Pod {
  id: string
  podCode: string
  siteName: string
  siteType: string
  ward: string
  district: string
  capacityKgDay: number
  installedDate: string
  status: string
  operatorName: string | null
  operatorPhone: string | null
  totalWasteKg: number
  totalLarvaeKg: number
  totalFrassKg: number
  totalCo2Avoided: number
  totalRevenueInr: number
}

interface Pilot {
  id: string
  pilotCode: string
  name: string
  startDate: string
  endDate: string | null
  status: string
  budgetInr: number
  spentInr: number
  wardCount: number
  podCount: number
  notes: string | null
}

interface Tender {
  id: string
  tenderCode: string
  title: string
  description: string
  podCount: number
  valueInr: number
  status: string
  publishDate: string | null
  closeDate: string | null
  awardee: string | null
}

interface SimulationData {
  totalWasteKg: number
  totalLarvaeKg: number
  totalFrassKg: number
  totalCo2AvoidedKg: number
  co2EquivalentCarsOffRoad: number
  larvaeRevenueInr: number
  frassRevenueInr: number
  carbonCreditRevenueInr: number
  totalRevenueInr: number
  govtSavingsInr: number
  capexInr: number
  opexInr: number
  netBenefitInr: number
  roiPct: number
  breakEvenDays: number
  timeSeries: Array<{ day: number; wasteKg: number; revenueInr: number; co2AvoidedKg: number }>
}

const fmt = (n: number) => n.toLocaleString('en-IN')
const fmtINR = (n: number) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`
  return `₹${n.toFixed(0)}`
}
const fmtKg = (n: number) => {
  if (n >= 1000000) return `${(n / 1000000).toFixed(2)}M kg`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K kg`
  return `${n.toFixed(0)} kg`
}

const SITE_TYPE_LABELS: Record<string, string> = {
  school: 'School', market: 'Market', residential: 'Residential',
  commercial: 'Commercial', public: 'Public Space', municipal: 'Municipal'
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-800 border-green-300',
  idle: 'bg-gray-100 text-gray-700 border-gray-300',
  maintenance: 'bg-amber-100 text-amber-800 border-amber-300',
  decommissioned: 'bg-red-100 text-red-800 border-red-300'
}

export default function Home() {
  const [tab, setTab] = useState('overview')
  const [overview, setOverview] = useState<Overview | null>(null)
  const [pods, setPods] = useState<Pod[]>([])
  const [pilots, setPilots] = useState<Pilot[]>([])
  const [tenders, setTenders] = useState<Tender[]>([])
  const [sim, setSim] = useState<SimulationData | null>(null)
  const [simPods, setSimPods] = useState(100)
  const [simDays, setSimDays] = useState(30)
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState<ReturnType<typeof JSON.stringify> | null>(null)

  // ─── Fetch overview ────────────────────────────────────────────
  const fetchOverview = useCallback(async () => {
    const r = await fetch('/api/overview')
    const j = await r.json()
    if (j.ok) setOverview(j.data)
  }, [])

  // ─── Fetch pods ────────────────────────────────────────────────
  const fetchPods = useCallback(async () => {
    const r = await fetch('/api/pods')
    const j = await r.json()
    if (j.ok) setPods(j.data)
  }, [])

  // ─── Fetch pilots ──────────────────────────────────────────────
  const fetchPilots = useCallback(async () => {
    const r = await fetch('/api/pilots')
    const j = await r.json()
    if (j.ok) setPilots(j.data)
  }, [])

  // ─── Fetch tenders ─────────────────────────────────────────────
  const fetchTenders = useCallback(async () => {
    const r = await fetch('/api/tenders')
    const j = await r.json()
    if (j.ok) setTenders(j.data)
  }, [])

  // ─── Generate report ───────────────────────────────────────────
  const genReport = useCallback(async () => {
    const r = await fetch(`/api/report?period=2026-Q3`)
    const j = await r.json()
    if (j.ok) {
      setReport(JSON.stringify(j.data, null, 2))
      toast.success('Implementation report generated')
    }
  }, [])

  useEffect(() => {
    // Initial data load on mount
    let mounted = true
    Promise.all([
      fetch('/api/overview').then(r => r.json()),
      fetch('/api/pods').then(r => r.json()),
      fetch('/api/pilots').then(r => r.json()),
      fetch('/api/tenders').then(r => r.json())
    ]).then(([o, podsJ, pilotsJ, tendersJ]) => {
      if (!mounted) return
      if (o.ok) setOverview(o.data)
      if (podsJ.ok) setPods(podsJ.data)
      if (pilotsJ.ok) setPilots(pilotsJ.data)
      if (tendersJ.ok) setTenders(tendersJ.data)
    }).catch(() => {})
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    let mounted = true
    fetch(`/api/simulate?pods=${simPods}&days=${simDays}`)
      .then(r => r.json())
      .then(j => { if (mounted && j.ok) { setSim(j.data); setLoading(false) } })
      .catch(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [simPods, simDays])

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white to-orange-50/30">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-6">
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-6 mb-6 bg-white border border-orange-200">
            <TabsTrigger value="overview" className="data-[state=active]:bg-[#000080] data-[state=active]:text-white"><Activity className="w-4 h-4 mr-1" />Overview</TabsTrigger>
            <TabsTrigger value="innovation" className="data-[state=active]:bg-[#000080] data-[state=active]:text-white"><Leaf className="w-4 h-4 mr-1" />Innovation</TabsTrigger>
            <TabsTrigger value="pods" className="data-[state=active]:bg-[#000080] data-[state=active]:text-white"><MapPin className="w-4 h-4 mr-1" />Pods</TabsTrigger>
            <TabsTrigger value="simulator" className="data-[state=active]:bg-[#000080] data-[state=active]:text-white"><Calculator className="w-4 h-4 mr-1" />Simulator</TabsTrigger>
            <TabsTrigger value="pilot" className="data-[state=active]:bg-[#000080] data-[state=active]:text-white"><Beaker className="w-4 h-4 mr-1" />Pilot Planner</TabsTrigger>
            <TabsTrigger value="reports" className="data-[state=active]:bg-[#000080] data-[state=active]:text-white"><FileText className="w-4 h-4 mr-1" />Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-0">
            <OverviewSection overview={overview} pods={pods} pilots={pilots} />
          </TabsContent>

          <TabsContent value="innovation" className="mt-0">
            <InnovationSection />
          </TabsContent>

          <TabsContent value="pods" className="mt-0">
            <PodsSection pods={pods} />
          </TabsContent>

          <TabsContent value="simulator" className="mt-0">
            <SimulatorSection sim={sim} pods={simPods} days={simDays} setPods={setSimPods} setDays={setSimDays} loading={loading} />
          </TabsContent>

          <TabsContent value="pilot" className="mt-0">
            <PilotSection pilots={pilots} tenders={tenders} refresh={fetchPilots} />
          </TabsContent>

          <TabsContent value="reports" className="mt-0">
            <ReportsSection genReport={genReport} report={report} />
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// Header — Delhi Gov-style with saffron + navy bands
// ════════════════════════════════════════════════════════════════
function Header() {
  return (
    <header className="w-full">
      <div className="h-1.5 bg-[#FF9933]" />
      <div className="h-0.5 bg-white" />
      <div className="h-1.5 bg-[#138808]" />
      <div className="bg-[#000080] text-white py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Ashoka Chakra-inspired emblem */}
            <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#FF9933]" aria-hidden>
              <circle cx="30" cy="30" r="26" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="30" cy="30" r="3" fill="currentColor" />
              {Array.from({ length: 24 }).map((_, i) => {
                const a = (i * 15) * Math.PI / 180
                return <line key={i} x1="30" y1="30" x2={30 + 26 * Math.cos(a)} y2={30 + 26 * Math.sin(a)} stroke="currentColor" strokeWidth="0.6" />
              })}
            </svg>
            <div>
              <div className="text-[10px] tracking-[0.2em] text-[#FF9933] font-semibold">GOVERNMENT OF NCT OF DELHI</div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">PrakritiBin Portal</h1>
              <p className="text-xs text-blue-200">Decentralized Black Soldier Fly Bioconversion Pod · Cabinet Innovation Challenge 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Badge variant="outline" className="bg-white/10 text-white border-white/30">
              <Sparkles className="w-3 h-3 mr-1 text-[#FF9933]" />Pilot Phase · Live
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/30">
              <Clock className="w-3 h-3 mr-1" />Updated {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </Badge>
          </div>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-auto bg-[#000080] text-white py-4 px-6 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-2">
        <div>© 2026 Government of NCT of Delhi · Department of Environment, Forest & Wildlife</div>
        <div className="flex gap-4 text-blue-200">
          <span>Swachh Bharat Mission 2.0 Aligned</span>
          <span>·</span>
          <span>Clean Yamuna Mission</span>
          <span>·</span>
          <span>Smart City Delhi</span>
        </div>
      </div>
    </footer>
  )
}

// ════════════════════════════════════════════════════════════════
// Overview Section
// ════════════════════════════════════════════════════════════════
function OverviewSection({ overview, pods, pilots }: { overview: Overview | null; pods: Pod[]; pilots: Pilot[] }) {
  if (!overview) return <LoadingCard />
  return (
    <div className="space-y-6">
      {/* Hero stat row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<Factory className="w-5 h-5" />} label="Pods Deployed" value={fmt(overview.totalPods)} sublabel={`${overview.activePods} active`} accent="navy" />
        <StatCard icon={<Trash2 className="w-5 h-5" />} label="Waste Processed" value={fmtKg(overview.totalWasteKg)} sublabel="diverted from landfill" accent="saffron" />
        <StatCard icon={<Recycle className="w-5 h-5" />} label="Revenue Generated" value={fmtINR(overview.totalRevenueInr)} sublabel="larvae + frass" accent="saffron" />
        <StatCard icon={<Cloud className="w-5 h-5" />} label="CO₂ Avoided" value={fmtKg(overview.totalCo2AvoidedKg)} sublabel={`≈ ${fmt(overview.co2EquivalentCarsOffRoad)} cars off road`} accent="green" />
      </div>

      {/* Two-column: site-type breakdown + district breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 border-orange-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#000080] flex items-center gap-2"><ChartBar className="w-5 h-5 text-[#FF9933]" />Pods by Site Type</h2>
            <Badge variant="outline" className="border-[#000080] text-[#000080]">{pods.length} total</Badge>
          </div>
          <div className="space-y-3">
            {Object.entries(overview.bySiteType).sort((a, b) => b[1] - a[1]).map(([type, count]) => {
              const pct = (count / overview.totalPods) * 100
              return (
                <div key={type}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{SITE_TYPE_LABELS[type] || type}</span>
                    <span className="text-gray-500">{count} pods · {pct.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#FF9933] to-[#FF7733]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        <Card className="p-6 border-orange-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#000080] flex items-center gap-2"><MapPin className="w-5 h-5 text-[#FF9933]" />Pods by District</h2>
            <Badge variant="outline" className="border-[#000080] text-[#000080]">{Object.keys(overview.byDistrict).length} districts</Badge>
          </div>
          <div className="space-y-3">
            {Object.entries(overview.byDistrict).sort((a, b) => b[1] - a[1]).map(([district, count]) => {
              const pct = (count / overview.totalPods) * 100
              return (
                <div key={district}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{district}</span>
                    <span className="text-gray-500">{count} pods · {pct.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#000080] to-[#0000a0]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* Quick glance + Active pilots */}
      <Card className="p-6 bg-gradient-to-br from-[#000080] to-[#000060] text-white border-[#000080]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2">
            <div className="text-xs text-[#FF9933] font-semibold tracking-widest mb-2">PILOT STATUS</div>
            <h3 className="text-2xl font-bold mb-2">3-Ward Validation Pilot in progress</h3>
            <p className="text-sm text-blue-100 mb-3">
              3 pods operational across Connaught Place, Lajpat Nagar, and Sarita Vihar. Daily logs validated. 8-month payback confirmed.
            </p>
            <div className="flex gap-2 flex-wrap">
              <Badge className="bg-[#FF9933] text-[#000080] hover:bg-[#FF7733]">8-mo payback validated</Badge>
              <Badge variant="outline" className="border-white/30 text-white">3 wards</Badge>
              <Badge variant="outline" className="border-white/30 text-white">12 cumulative pods</Badge>
            </div>
          </div>
          <div className="text-center md:text-right">
            <div className="text-5xl font-black text-[#FF9933]">{fmtINR(overview.totalSavingsInr)}</div>
            <div className="text-xs text-blue-200 mt-1">Landfill Cost Saved</div>
          </div>
        </div>
      </Card>

      {/* Top 5 pods */}
      <Card className="p-6 border-orange-200">
        <h2 className="text-lg font-bold text-[#000080] flex items-center gap-2 mb-4"><TrendingUp className="w-5 h-5 text-[#FF9933]" />Top 5 Pods by Waste Processed</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#000080] text-white">
                <th className="text-left p-3 font-semibold">Pod Code</th>
                <th className="text-left p-3 font-semibold">Site</th>
                <th className="text-left p-3 font-semibold">Ward</th>
                <th className="text-right p-3 font-semibold">Waste (kg)</th>
                <th className="text-right p-3 font-semibold">Revenue (₹)</th>
                <th className="text-right p-3 font-semibold">CO₂ Avoided (kg)</th>
              </tr>
            </thead>
            <tbody>
              {[...pods].sort((a, b) => b.totalWasteKg - a.totalWasteKg).slice(0, 5).map((p, i) => (
                <tr key={p.id} className={i % 2 ? 'bg-orange-50/30' : 'bg-white'}>
                  <td className="p-3 font-mono font-semibold text-[#000080]">{p.podCode}</td>
                  <td className="p-3">{p.siteName}</td>
                  <td className="p-3"><Badge variant="outline" className="border-gray-300">{p.ward}</Badge></td>
                  <td className="p-3 text-right font-semibold">{fmt(p.totalWasteKg)}</td>
                  <td className="p-3 text-right text-[#138808] font-semibold">{fmtINR(p.totalRevenueInr)}</td>
                  <td className="p-3 text-right text-gray-600">{fmt(p.totalCo2Avoided)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function StatCard({ icon, label, value, sublabel, accent }: {
  icon: React.ReactNode; label: string; value: string; sublabel: string
  accent: 'navy' | 'saffron' | 'green'
}) {
  const colors = {
    navy: 'from-[#000080] to-[#000060] text-white',
    saffron: 'from-[#FF9933] to-[#FF7733] text-white',
    green: 'from-[#138808] to-[#0d6406] text-white'
  }
  const subColors = {
    navy: 'text-blue-200', saffron: 'text-orange-100', green: 'text-green-100'
  }
  return (
    <Card className={`p-5 bg-gradient-to-br ${colors[accent]} border-none`}>
      <div className="flex items-center gap-2 mb-2 opacity-90">{icon}<span className="text-xs font-medium uppercase tracking-wider">{label}</span></div>
      <div className="text-3xl font-black">{value}</div>
      <div className={`text-xs ${subColors[accent]} mt-1`}>{sublabel}</div>
    </Card>
  )
}

function LoadingCard() {
  return (
    <Card className="p-12 text-center border-orange-200">
      <div className="animate-pulse text-[#000080]">Loading dashboard data…</div>
    </Card>
  )
}

// ════════════════════════════════════════════════════════════════
// Innovation Section — showcase the PrakritiBin
// ════════════════════════════════════════════════════════════════
function InnovationSection() {
  return (
    <div className="space-y-6">
      <Card className="p-8 bg-gradient-to-br from-orange-50 to-white border-orange-200">
        <div className="text-xs tracking-widest text-[#FF9933] font-bold mb-2">WINNING INNOVATION · CABINET CHALLENGE 2026</div>
        <h2 className="text-3xl md:text-4xl font-black text-[#000080] mb-2">PrakritiBin</h2>
        <p className="text-lg text-gray-700 mb-4">Decentralized Black Soldier Fly Bioconversion Pod</p>
        <p className="text-sm text-gray-600 max-w-3xl leading-relaxed">
          A 4×4×6 ft modular pod that uses Hermetia illucens larvae to convert 100 kg of mixed food waste per day into 18 kg of high-protein larvae (poultry/aqua feed at ₹50/kg) and 25 kg of frass (premium organic fertilizer at ₹30/kg). Solar-powered, off-grid, requires 5 minutes/day of operator attention, and pays back its ₹52,000 capital cost in 8 months.
        </p>
      </Card>

      {/* 4-zone architecture diagram */}
      <Card className="p-6 border-orange-200">
        <h3 className="text-lg font-bold text-[#000080] mb-4 flex items-center gap-2"><Factory className="w-5 h-5 text-[#FF9933]" />Pod Architecture — 4-Zone System</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {[
            { num: 1, name: 'Feed Tray', color: 'bg-[#FF9933] text-[#000080]', desc: 'Receives 100 kg/day shredded food waste. Drain holes prevent anaerobic conditions.', icon: <Trash2 className="w-6 h-6" /> },
            { num: 2, name: 'Nursery Chamber', color: 'bg-orange-50 text-[#000080] border border-[#FF9933]', desc: 'Self-sustaining larvae colony. Adults emerge, mate, and oviposit here.', icon: <Leaf className="w-6 h-6" /> },
            { num: 3, name: 'Migration Ramp', color: 'bg-orange-50 text-[#000080] border border-[#FF9933]', desc: '30° self-harvest ramp. Prepupal larvae climb up and drop into collection bucket.', icon: <TrendingUp className="w-6 h-6" /> },
            { num: 4, name: 'Frass Drawer', color: 'bg-[#000080] text-white', desc: '25 kg/day premium organic fertilizer. Sieved and bagged for retail.', icon: <Recycle className="w-6 h-6" /> },
          ].map(z => (
            <div key={z.num} className={`p-5 rounded-lg ${z.color}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-white/30 flex items-center justify-center text-sm font-black">{z.num}</div>
                {z.icon}
              </div>
              <div className="font-bold mb-1">{z.name}</div>
              <div className="text-xs opacity-90 leading-relaxed">{z.desc}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* 5 Hero Features */}
      <div>
        <h3 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><Sparkles className="w-5 h-5 text-[#FF9933]" />Top 5 Hero Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {[
            { icon: <Clock className="w-5 h-5" />, title: '24-Hour Cycle', desc: 'Visible mass reduction in 24 hrs. Same-day demo-ready.' },
            { icon: <Leaf className="w-5 h-5" />, title: 'Self-Sustaining', desc: 'Colony perpetuates indefinitely. Zero restocking cost.' },
            { icon: <Banknote className="w-5 h-5" />, title: 'Dual Revenue', desc: 'Larvae ₹900/day + Frass ₹750/day = ₹1,650/day gross.' },
            { icon: <Scale className="w-5 h-5" />, title: 'Modular', desc: '4×4×6 ft. Fits through doorways. Tata Ace transportable.' },
            { icon: <Cloud className="w-5 h-5" />, title: 'Carbon-Negative', desc: '0.19 kg CO₂-eq avoided per kg waste. Carbon-credit eligible.' },
          ].map((f, i) => (
            <Card key={i} className="p-4 border-l-4 border-l-[#FF9933]">
              <div className="text-[#FF9933] mb-2">{f.icon}</div>
              <div className="font-bold text-sm text-[#000080] mb-1">{f.title}</div>
              <div className="text-xs text-gray-600 leading-relaxed">{f.desc}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* BOM top 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 border-orange-200">
          <h3 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><Building2 className="w-5 h-5 text-[#FF9933]" />Bill of Materials — Top 5</h3>
          <table className="w-full text-sm">
            <tbody>
              {[
                ['SS 304 frame', '₹4,500'],
                ['HDPE body 4mm', '₹6,500'],
                ['Solar 50W + controller', '₹2,850'],
                ['IoT sensors + ESP32', '₹2,100'],
                ['BSF larvae starter', '₹3,200'],
              ].map(([c, p]) => (
                <tr key={c} className="border-b border-orange-100">
                  <td className="py-2 text-gray-700">{c}</td>
                  <td className="py-2 text-right font-semibold text-[#000080]">{p}</td>
                </tr>
              ))}
              <tr className="bg-[#000080] text-white">
                <td className="py-3 px-2 font-bold">GRAND TOTAL (incl. install)</td>
                <td className="py-3 px-2 text-right font-black text-[#FF9933]">₹52,000</td>
              </tr>
            </tbody>
          </table>
        </Card>

        <Card className="p-6 border-orange-200">
          <h3 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><ChartLine className="w-5 h-5 text-[#FF9933]" />Per-Pod Economics</h3>
          <div className="space-y-3">
            <EconRow label="Capital cost" value="₹52,000" color="text-gray-700" />
            <EconRow label="Annual revenue" value="₹6,02,250" color="text-[#138808]" />
            <EconRow label="Annual OpEx" value="₹7,200" color="text-gray-600" />
            <EconRow label="Net annual profit" value="₹5,96,750" color="text-[#138808] font-bold" />
            <EconRow label="Payback period" value="8 months" color="text-[#FF9933] font-bold" />
            <EconRow label="10-year LCA" value="−121.8 t CO₂-eq" color="text-[#138808]" />
          </div>
        </Card>
      </div>
    </div>
  )
}

function EconRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-orange-100">
      <span className="text-sm text-gray-600">{label}</span>
      <span className={`text-sm font-semibold ${color}`}>{value}</span>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// Pods Section — list and filter pods
// ════════════════════════════════════════════════════════════════
function PodsSection({ pods }: { pods: Pod[] }) {
  const [filterType, setFilterType] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const filtered = pods.filter(p =>
    (filterType === 'all' || p.siteType === filterType) &&
    (filterStatus === 'all' || p.status === filterStatus)
  )

  return (
    <div className="space-y-4">
      <Card className="p-4 border-orange-200">
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-sm font-semibold text-[#000080]">Filters:</div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Site type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All site types</SelectItem>
              <SelectItem value="market">Market</SelectItem>
              <SelectItem value="school">School</SelectItem>
              <SelectItem value="residential">Residential</SelectItem>
              <SelectItem value="commercial">Commercial</SelectItem>
              <SelectItem value="public">Public Space</SelectItem>
              <SelectItem value="municipal">Municipal</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="idle">Idle</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
              <SelectItem value="decommissioned">Decommissioned</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="outline" className="border-[#000080] text-[#000080]">{filtered.length} of {pods.length} pods</Badge>
        </div>
      </Card>

      <Card className="border-orange-200">
        <ScrollArea className="h-[600px]">
          <div className="divide-y divide-orange-100">
            {filtered.map(p => (
              <div key={p.id} className="p-4 hover:bg-orange-50/30">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-[#000080]">{p.podCode}</span>
                      <Badge className={`text-xs ${STATUS_COLORS[p.status] || 'bg-gray-100 text-gray-700'}`}>{p.status}</Badge>
                      <Badge variant="outline" className="text-xs border-[#FF9933] text-[#FF9933]">{SITE_TYPE_LABELS[p.siteType] || p.siteType}</Badge>
                    </div>
                    <div className="font-semibold text-gray-800">{p.siteName}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      <MapPin className="inline w-3 h-3 mr-1" />Ward {p.ward} · {p.district} District · Capacity {p.capacityKgDay} kg/day
                    </div>
                    {p.operatorName && (
                      <div className="text-xs text-gray-500 mt-1">
                        <Users className="inline w-3 h-3 mr-1" />Operator: {p.operatorName}
                        {p.operatorPhone && <><Phone className="inline w-3 h-3 ml-2 mr-1" />{p.operatorPhone}</>}
                      </div>
                    )}
                  </div>
                  <div className="text-right grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                    <div>
                      <div className="text-gray-500">Waste</div>
                      <div className="font-bold text-[#000080]">{fmt(p.totalWasteKg)} kg</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Revenue</div>
                      <div className="font-bold text-[#138808]">{fmtINR(p.totalRevenueInr)}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Larvae</div>
                      <div className="font-bold text-gray-700">{fmt(p.totalLarvaeKg)} kg</div>
                    </div>
                    <div>
                      <div className="text-gray-500">CO₂ avoided</div>
                      <div className="font-bold text-gray-700">{fmt(p.totalCo2Avoided)} kg</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Card>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// Simulator Section — interactive waste-reduction simulator
// ════════════════════════════════════════════════════════════════
function SimulatorSection({ sim, pods, days, setPods, setDays, loading }: {
  sim: SimulationData | null; pods: number; days: number
  setPods: (n: number) => void; setDays: (n: number) => void; loading: boolean
}) {
  return (
    <div className="space-y-6">
      <Card className="p-6 border-orange-200">
        <h2 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><Calculator className="w-5 h-5 text-[#FF9933]" />Waste Reduction Impact Simulator</h2>
        <p className="text-sm text-gray-600 mb-4">Adjust pod count and time horizon to simulate city-wide impact. Each pod processes 100 kg/day of food waste into 18 kg larvae + 25 kg frass, avoiding 0.19 kg CO₂-eq per kg waste.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label className="text-xs uppercase tracking-wider text-gray-500 mb-2">Number of pods</Label>
            <Input type="number" min={1} max={50000} value={pods} onChange={e => setPods(Math.max(1, Math.min(50000, parseInt(e.target.value) || 1)))} className="text-lg font-bold" />
            <input type="range" min={1} max={11000} value={Math.min(pods, 11000)} onChange={e => setPods(parseInt(e.target.value))} className="w-full mt-2 accent-[#FF9933]" />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1 (pilot)</span>
              <span>250 (Phase 3)</span>
              <span>11,000 (city-wide)</span>
            </div>
          </div>
          <div>
            <Label className="text-xs uppercase tracking-wider text-gray-500 mb-2">Time horizon (days)</Label>
            <Input type="number" min={1} max={3650} value={days} onChange={e => setDays(Math.max(1, Math.min(3650, parseInt(e.target.value) || 1)))} className="text-lg font-bold" />
            <input type="range" min={1} max={730} value={Math.min(days, 730)} onChange={e => setDays(parseInt(e.target.value))} className="w-full mt-2 accent-[#FF9933]" />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1 day</span>
              <span>90 days (pilot)</span>
              <span>730 days (2 yr)</span>
            </div>
          </div>
        </div>
      </Card>

      {loading || !sim ? (
        <LoadingCard />
      ) : (
        <>
          {/* Headline outcomes */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={<Trash2 className="w-5 h-5" />} label="Waste Diverted" value={fmtKg(sim.totalWasteKg)} sublabel="from landfill" accent="saffron" />
            <StatCard icon={<Banknote className="w-5 h-5" />} label="Total Revenue" value={fmtINR(sim.totalRevenueInr)} sublabel="larvae + frass + carbon" accent="saffron" />
            <StatCard icon={<Building2 className="w-5 h-5" />} label="Govt Savings" value={fmtINR(sim.govtSavingsInr)} sublabel="landfill cost avoided" accent="navy" />
            <StatCard icon={<Cloud className="w-5 h-5" />} label="CO₂ Avoided" value={fmtKg(sim.totalCo2AvoidedKg)} sublabel={`≈ ${fmt(sim.co2EquivalentCarsOffRoad)} cars off road`} accent="green" />
          </div>

          {/* Financial model */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 border-orange-200">
              <h3 className="text-lg font-bold text-[#000080] mb-4 flex items-center gap-2"><ChartBar className="w-5 h-5 text-[#FF9933]" />Financial Model</h3>
              <div className="space-y-2 text-sm">
                <Row label="Capital expenditure" value={fmtINR(sim.capexInr)} sub={`${pods} pods × ₹52K`} />
                <Row label="Operating expenditure" value={fmtINR(sim.opexInr)} sub={`over ${days} days`} />
                <Row label="Larvae revenue" value={fmtINR(sim.larvaeRevenueInr)} sub={`${fmt(sim.totalLarvaeKg)} kg × ₹50`} color="text-[#138808]" />
                <Row label="Frass revenue" value={fmtINR(sim.frassRevenueInr)} sub={`${fmt(sim.totalFrassKg)} kg × ₹30`} color="text-[#138808]" />
                <Row label="Carbon credit revenue" value={fmtINR(sim.carbonCreditRevenueInr)} sub={`${fmt(sim.totalCo2AvoidedKg)} kg × ₹0.25`} color="text-[#138808]" />
                <Row label="Govt landfill savings" value={fmtINR(sim.govtSavingsInr)} sub={`${fmtKg(sim.totalWasteKg)} × ₹95`} color="text-[#000080]" />
                <div className="border-t-2 border-[#000080] pt-2 mt-2">
                  <Row label="NET BENEFIT" value={fmtINR(sim.netBenefitInr)} color="text-[#138808] font-black" big />
                  <Row label="ROI" value={`${sim.roiPct.toLocaleString('en-IN')}%`} color="text-[#FF9933] font-bold" big />
                  <Row label="Break-even" value={`${sim.breakEvenDays} days`} color="text-[#000080] font-bold" big />
                </div>
              </div>
            </Card>

            <Card className="p-6 border-orange-200">
              <h3 className="text-lg font-bold text-[#000080] mb-4 flex items-center gap-2"><ChartLine className="w-5 h-5 text-[#FF9933]" />Cumulative Impact Over Time</h3>
              <SimChart data={sim.timeSeries} />
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function Row({ label, value, sub, color = '', big = false }: {
  label: string; value: string; sub?: string; color?: string; big?: boolean
}) {
  return (
    <div className="flex justify-between items-baseline">
      <div>
        <div className={big ? 'font-bold text-gray-800' : 'text-gray-600'}>{label}</div>
        {sub && <div className="text-xs text-gray-400">{sub}</div>}
      </div>
      <div className={`${big ? 'text-lg' : 'text-sm'} ${color || 'text-gray-700'}`}>{value}</div>
    </div>
  )
}

function SimChart({ data }: { data: SimulationData['timeSeries'] }) {
  if (!data.length) return <div className="text-center text-gray-500">No data</div>
  const maxWaste = Math.max(...data.map(d => d.wasteKg))
  const maxRev = Math.max(...data.map(d => d.revenueInr))
  return (
    <div>
      <div className="text-xs text-gray-500 mb-2 flex gap-4">
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#FF9933]" />Waste (kg)</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#138808]" />Revenue (₹)</span>
      </div>
      <div className="relative h-64 border-l border-b border-gray-200">
        {data.map((d, i) => {
          const w = (d.wasteKg / maxWaste) * 100
          const r = (d.revenueInr / maxRev) * 100
          const bw = 100 / data.length
          return (
            <div key={i} className="absolute bottom-0 flex flex-col justify-end" style={{ left: `${i * bw}%`, width: `${bw}%`, height: '100%' }}>
              <div className="absolute bottom-0 w-full bg-[#FF9933]/70" style={{ height: `${w}%` }} />
              <div className="absolute bottom-0 w-full bg-[#138808]/70" style={{ height: `${r}%`, width: '40%', right: 0 }} />
            </div>
          )
        })}
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>Day {data[0].day}</span>
        <span>Day {data[data.length - 1].day}</span>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// Pilot Section — plan new pilots + view existing
// ════════════════════════════════════════════════════════════════
function PilotSection({ pilots, tenders, refresh }: {
  pilots: Pilot[]; tenders: Tender[]; refresh: () => void
}) {
  const [form, setForm] = useState({
    pilotCode: '', name: '', startDate: '', budgetInr: '320000',
    wardCount: '3', podCount: '3', notes: ''
  })
  const [submitting, setSubmitting] = useState(false)

  const submit = async () => {
    setSubmitting(true)
    try {
      const r = await fetch('/api/pilots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const j = await r.json()
      if (j.ok) {
        toast.success(`Pilot ${form.pilotCode} created successfully`)
        setForm({ pilotCode: '', name: '', startDate: '', budgetInr: '320000', wardCount: '3', podCount: '3', notes: '' })
        refresh()
      } else {
        toast.error(j.error || 'Failed to create pilot')
      }
    } catch {
      toast.error('Network error')
    }
    setSubmitting(false)
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 border-orange-200">
        <h2 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><Beaker className="w-5 h-5 text-[#FF9933]" />Plan New Pilot Deployment</h2>
        <p className="text-sm text-gray-600 mb-4">Define a new pilot deployment. Recommended template: 3 wards × 1 pod = ₹3.2L total cost (includes 30-day ops + impact audit).</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs">Pilot Code *</Label>
            <Input placeholder="e.g. PILOT-3WARD" value={form.pilotCode} onChange={e => setForm({ ...form, pilotCode: e.target.value.toUpperCase() })} />
          </div>
          <div>
            <Label className="text-xs">Pilot Name *</Label>
            <Input placeholder="e.g. 3-Ward Validation Pilot" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label className="text-xs">Start Date *</Label>
            <Input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div>
            <Label className="text-xs">Budget (₹) *</Label>
            <Input type="number" value={form.budgetInr} onChange={e => setForm({ ...form, budgetInr: e.target.value })} />
          </div>
          <div>
            <Label className="text-xs">Number of Wards *</Label>
            <Input type="number" min={1} value={form.wardCount} onChange={e => setForm({ ...form, wardCount: e.target.value })} />
          </div>
          <div>
            <Label className="text-xs">Number of Pods *</Label>
            <Input type="number" min={1} value={form.podCount} onChange={e => setForm({ ...form, podCount: e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs">Notes / Scope</Label>
            <Textarea placeholder="Site types, expected waste volume, success criteria…" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} />
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button onClick={submit} disabled={submitting || !form.pilotCode || !form.name || !form.startDate} className="bg-[#000080] hover:bg-[#000060] text-white">
            {submitting ? 'Creating…' : 'Create Pilot'} <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
          <Button variant="outline" onClick={() => setForm({ pilotCode: '', name: '', startDate: '', budgetInr: '320000', wardCount: '3', podCount: '3', notes: '' })}>
            Reset
          </Button>
        </div>
      </Card>

      {/* Existing pilots */}
      <Card className="p-6 border-orange-200">
        <h3 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-[#FF9933]" />Existing Pilots ({pilots.length})</h3>
        {pilots.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No pilots yet. Create one above.</div>
        ) : (
          <div className="space-y-3">
            {pilots.map(p => {
              const spentPct = p.budgetInr > 0 ? (p.spentInr / p.budgetInr) * 100 : 0
              return (
                <div key={p.id} className="border border-orange-200 rounded-lg p-4 bg-orange-50/20">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono font-bold text-[#000080]">{p.pilotCode}</span>
                        <Badge className={p.status === 'active' ? 'bg-[#138808] text-white' : 'bg-gray-200 text-gray-700'}>{p.status}</Badge>
                      </div>
                      <div className="font-semibold text-gray-800">{p.name}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        Started {new Date(p.startDate).toLocaleDateString('en-IN')} · {p.wardCount} wards · {p.podCount} pods
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">Budget</div>
                      <div className="font-bold text-[#000080]">{fmtINR(p.budgetInr)}</div>
                      <div className="text-xs text-gray-500">Spent {fmtINR(p.spentInr)} ({spentPct.toFixed(0)}%)</div>
                    </div>
                  </div>
                  {p.notes && <div className="text-xs text-gray-600 italic mt-2">{p.notes}</div>}
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Active tenders */}
      <Card className="p-6 border-orange-200">
        <h3 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><FileText className="w-5 h-5 text-[#FF9933]" />Active Tenders ({tenders.length})</h3>
        {tenders.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No tenders yet.</div>
        ) : (
          <div className="space-y-3">
            {tenders.map(t => (
              <div key={t.id} className="border border-orange-200 rounded-lg p-4 bg-orange-50/20">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-[#000080]">{t.tenderCode}</span>
                      <Badge variant="outline" className="border-[#FF9933] text-[#FF9933] uppercase">{t.status}</Badge>
                    </div>
                    <div className="font-semibold text-gray-800">{t.title}</div>
                    <div className="text-xs text-gray-600 mt-1">{t.description}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500">Value</div>
                    <div className="font-bold text-[#138808]">{fmtINR(t.valueInr)}</div>
                    <div className="text-xs text-gray-500">{t.podCount} pods</div>
                  </div>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  {t.publishDate && `Published: ${new Date(t.publishDate).toLocaleDateString('en-IN')}`}
                  {t.closeDate && ` · Close: ${new Date(t.closeDate).toLocaleDateString('en-IN')}`}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// Reports Section — generate implementation reports
// ════════════════════════════════════════════════════════════════
function ReportsSection({ genReport, report }: {
  genReport: () => void; report: ReturnType<typeof JSON.stringify> | null
}) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    if (report) {
      navigator.clipboard.writeText(report)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const download = () => {
    if (!report) return
    const blob = new Blob([report], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `prakritibin-report-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 border-orange-200">
        <h2 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><FileText className="w-5 h-5 text-[#FF9933]" />Generate Implementation Report</h2>
        <p className="text-sm text-gray-600 mb-4">
          Generate a comprehensive implementation report for cabinet review. The report aggregates data from all deployed pods, calculates cumulative impact metrics, and provides executive recommendations.
        </p>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={genReport} className="bg-[#000080] hover:bg-[#000060] text-white">
            <FileText className="w-4 h-4 mr-1" /> Generate Q3 2026 Report
          </Button>
          {report && (
            <>
              <Button variant="outline" onClick={copy}>
                {copied ? <CheckCircle2 className="w-4 h-4 mr-1 text-[#138808]" /> : null}
                {copied ? 'Copied!' : 'Copy JSON'}
              </Button>
              <Button variant="outline" onClick={download}>
                <ArrowRight className="w-4 h-4 mr-1" /> Download
              </Button>
            </>
          )}
        </div>
      </Card>

      {report && (
        <Card className="p-6 border-orange-200">
          <h3 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><ChartBar className="w-5 h-5 text-[#FF9933]" />Report Output (JSON)</h3>
          <pre className="text-xs bg-[#000080] text-[#FF9933] p-4 rounded-md overflow-x-auto max-h-[500px] overflow-y-auto font-mono">
{report}
          </pre>
        </Card>
      )}

      {/* Cabinet presentation structure */}
      <Card className="p-6 border-orange-200">
        <h3 className="text-lg font-bold text-[#000080] mb-3 flex items-center gap-2"><Sparkles className="w-5 h-5 text-[#FF9933]" />Cabinet Presentation Structure</h3>
        <p className="text-sm text-gray-600 mb-4">A separate 12-slide .pptx file is available for direct ministerial briefing. The deck follows this narrative arc:</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            ['01', 'Cover + Problem', 'Saffron-navy-white cover, 11,400 TPD problem framing'],
            ['02-03', 'Opportunity', '4,400 TPD food waste, MSW composition chart'],
            ['04', 'Why Existing Fails', 'Comparison table of 5 existing approaches'],
            ['05-06', 'Solution + Demo', 'PrakritiBin intro + live demonstration timeline'],
            ['07-08', 'Science + Heroes', 'LCA, sensitivity, 5 hero features'],
            ['09-10', 'BOM + Financials', '₹52K cost, 8-mo payback, 1,330% ROI'],
            ['11-12', 'Roadmap + Ask', '11,000 pods by Mar 2027 + ₹77 Cr ask'],
          ].map(([num, title, desc]) => (
            <div key={num} className="border-l-4 border-l-[#FF9933] pl-3">
              <div className="text-xs font-mono font-bold text-[#FF9933]">SLIDES {num}</div>
              <div className="font-semibold text-sm text-[#000080]">{title}</div>
              <div className="text-xs text-gray-600">{desc}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
