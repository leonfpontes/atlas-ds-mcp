import { useState } from "react"
import {
  DollarSign,
  Receipt,
  RotateCcw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type PeriodKey = "today" | "week" | "month"

type TopProduct = {
  id: string
  name: string
  sku: string
  units: number
  revenue: number
  change: number
}

type PeriodData = {
  label: string
  description: string
  revenue: number
  revenueChange: number
  orders: number
  ordersChange: number
  basketChange: number
  returns: number
  returnsChange: number
  topProducts: TopProduct[]
}

const PERIOD_KEYS: PeriodKey[] = ["today", "week", "month"]

const PERIODS: Record<PeriodKey, PeriodData> = {
  today: {
    label: "Today",
    description: "Sales since opening at 07:00",
    revenue: 4820.5,
    revenueChange: 8.2,
    orders: 146,
    ordersChange: 5.1,
    basketChange: 2.9,
    returns: 7,
    returnsChange: -2.4,
    topProducts: [
      { id: "p1", name: "Organic whole milk 2L", sku: "DAI-1021", units: 118, revenue: 472.0, change: 12.4 },
      { id: "p2", name: "Sourdough loaf, seeded", sku: "BKY-0457", units: 74, revenue: 407.0, change: 6.1 },
      { id: "p3", name: "Free-range eggs (12)", sku: "DAI-1103", units: 69, revenue: 351.9, change: -1.8 },
      { id: "p4", name: "Cold-pressed orange juice 1L", sku: "BEV-0288", units: 52, revenue: 286.0, change: 3.5 },
      { id: "p5", name: "Baby spinach 200g", sku: "PRD-0912", units: 61, revenue: 244.0, change: -4.2 },
    ],
  },
  week: {
    label: "This week",
    description: "Monday to today",
    revenue: 28640.75,
    revenueChange: 4.6,
    orders: 912,
    ordersChange: 3.3,
    basketChange: 1.2,
    returns: 39,
    returnsChange: 0.8,
    topProducts: [
      { id: "p1", name: "Organic whole milk 2L", sku: "DAI-1021", units: 705, revenue: 2820.0, change: 5.0 },
      { id: "p2", name: "Sourdough loaf, seeded", sku: "BKY-0457", units: 466, revenue: 2562.0, change: 2.7 },
      { id: "p3", name: "Free-range eggs (12)", sku: "DAI-1103", units: 431, revenue: 2198.1, change: -0.9 },
      { id: "p4", name: "Baby spinach 200g", sku: "PRD-0912", units: 389, revenue: 1556.0, change: -2.3 },
      { id: "p5", name: "Cold-pressed orange juice 1L", sku: "BEV-0288", units: 337, revenue: 1853.5, change: 1.6 },
    ],
  },
  month: {
    label: "This month",
    description: "1 to today",
    revenue: 118295.2,
    revenueChange: 11.4,
    orders: 3878,
    ordersChange: 9.7,
    basketChange: 1.6,
    returns: 162,
    returnsChange: -5.5,
    topProducts: [
      { id: "p1", name: "Organic whole milk 2L", sku: "DAI-1021", units: 2911, revenue: 11644.0, change: 9.2 },
      { id: "p2", name: "Sourdough loaf, seeded", sku: "BKY-0457", units: 1893, revenue: 10411.5, change: 7.8 },
      { id: "p3", name: "Free-range eggs (12)", sku: "DAI-1103", units: 1788, revenue: 9118.8, change: 3.1 },
      { id: "p4", name: "Cold-pressed orange juice 1L", sku: "BEV-0288", units: 1402, revenue: 7707.0, change: -1.4 },
      { id: "p5", name: "Baby spinach 200g", sku: "PRD-0912", units: 1510, revenue: 6040.0, change: -3.6 },
    ],
  },
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const count = new Intl.NumberFormat("en-US")

function formatChange(value: number) {
  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toFixed(1)}%`
}

function ChangeBadge({ value, lowerIsBetter = false }: { value: number; lowerIsBetter?: boolean }) {
  const isGood = lowerIsBetter ? value <= 0 : value >= 0
  const Icon = value >= 0 ? TrendingUp : TrendingDown
  return (
    <Badge
      variant="outline"
      className={
        isGood
          ? "gap-1 border-emerald-600/30 text-emerald-700 dark:text-emerald-400"
          : "gap-1 border-red-600/30 text-red-700 dark:text-red-400"
      }
    >
      <Icon className="size-3" aria-hidden="true" />
      {formatChange(value)}
    </Badge>
  )
}

type SummaryCardProps = {
  title: string
  value: string
  change: number
  icon: LucideIcon
  lowerIsBetter?: boolean
  hint: string
}

function SummaryCard({ title, value, change, icon: Icon, lowerIsBetter, hint }: SummaryCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-2xl font-semibold tracking-tight">{value}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ChangeBadge value={change} lowerIsBetter={lowerIsBetter} />
          <span>{hint}</span>
        </div>
      </CardContent>
    </Card>
  )
}

function PeriodView({ data }: { data: PeriodData }) {
  const averageBasket = data.orders > 0 ? data.revenue / data.orders : 0

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Revenue"
          value={currency.format(data.revenue)}
          change={data.revenueChange}
          icon={DollarSign}
          hint="vs previous period"
        />
        <SummaryCard
          title="Orders"
          value={count.format(data.orders)}
          change={data.ordersChange}
          icon={ShoppingBag}
          hint="vs previous period"
        />
        <SummaryCard
          title="Average basket"
          value={currency.format(averageBasket)}
          change={data.basketChange}
          icon={Receipt}
          hint="vs previous period"
        />
        <SummaryCard
          title="Returns"
          value={count.format(data.returns)}
          change={data.returnsChange}
          icon={RotateCcw}
          lowerIsBetter
          hint="fewer is better"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 5 products</CardTitle>
          <CardDescription>Ranked by revenue, {data.description.toLowerCase()}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="text-right">Units</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topProducts.map((product, index) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium text-muted-foreground">{index + 1}</TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{product.sku}</TableCell>
                  <TableCell className="text-right tabular-nums">{count.format(product.units)}</TableCell>
                  <TableCell className="text-right tabular-nums">{currency.format(product.revenue)}</TableCell>
                  <TableCell className="text-right">
                    <ChangeBadge value={product.change} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default function FernhillMarketDashboard() {
  const [period, setPeriod] = useState<PeriodKey>("today")

  return (
    <main className="min-h-screen bg-background p-6 text-foreground md:p-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-1">
          <p className="text-sm font-medium text-muted-foreground">Fernhill Market</p>
          <h1 className="text-3xl font-semibold tracking-tight">Sales dashboard</h1>
        </header>

        <Tabs value={period} onValueChange={(value) => setPeriod(value as PeriodKey)}>
          <TabsList>
            {PERIOD_KEYS.map((key) => (
              <TabsTrigger key={key} value={key}>
                {PERIODS[key].label}
              </TabsTrigger>
            ))}
          </TabsList>

          {PERIOD_KEYS.map((key) => (
            <TabsContent key={key} value={key} className="mt-6">
              <PeriodView data={PERIODS[key]} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </main>
  )
}
