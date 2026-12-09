import { useState } from "react"
import { ArrowDownRight, ArrowUpRight, Info } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

type Period = "today" | "week" | "month"

type Kpi = {
  id: string
  label: string
  value: string
  delta: number
  comparison: string
  lowerIsBetter?: boolean
}

type Product = {
  name: string
  sku: string
  units: string
  revenue: string
  share: string
}

type PeriodData = {
  kpis: Kpi[]
  topProducts: Product[]
}

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
]

const SALES_BY_PERIOD: Record<Period, PeriodData> = {
  today: {
    kpis: [
      {
        id: "revenue",
        label: "Revenue",
        value: "$4,820.55",
        delta: 6.4,
        comparison: "vs. same day last week",
      },
      {
        id: "orders",
        label: "Orders",
        value: "137",
        delta: 4.1,
        comparison: "vs. same day last week",
      },
      {
        id: "basket",
        label: "Average basket",
        value: "$35.18",
        delta: 2.2,
        comparison: "vs. same day last week",
      },
      {
        id: "returns",
        label: "Returns",
        value: "5",
        delta: -28.6,
        comparison: "vs. same day last week",
        lowerIsBetter: true,
      },
    ],
    topProducts: [
      { name: "Sourdough loaf", sku: "FH-1001", units: "42", revenue: "$378.00", share: "7.8%" },
      { name: "Oat milk 1 L", sku: "FH-2214", units: "61", revenue: "$183.00", share: "3.8%" },
      { name: "Free-range eggs (12)", sku: "FH-3080", units: "38", revenue: "$171.00", share: "3.5%" },
      { name: "Cold brew coffee 250 ml", sku: "FH-4412", units: "33", revenue: "$132.00", share: "2.7%" },
      { name: "Tomatoes on the vine 500 g", sku: "FH-1750", units: "29", revenue: "$101.50", share: "2.1%" },
    ],
  },
  week: {
    kpis: [
      {
        id: "revenue",
        label: "Revenue",
        value: "$28,914.10",
        delta: 3.8,
        comparison: "vs. last week",
      },
      {
        id: "orders",
        label: "Orders",
        value: "842",
        delta: 2.7,
        comparison: "vs. last week",
      },
      {
        id: "basket",
        label: "Average basket",
        value: "$34.34",
        delta: 1.0,
        comparison: "vs. last week",
      },
      {
        id: "returns",
        label: "Returns",
        value: "23",
        delta: 9.5,
        comparison: "vs. last week",
        lowerIsBetter: true,
      },
    ],
    topProducts: [
      { name: "Sourdough loaf", sku: "FH-1001", units: "262", revenue: "$2,358.00", share: "8.2%" },
      { name: "Oat milk 1 L", sku: "FH-2214", units: "388", revenue: "$1,164.00", share: "4.0%" },
      { name: "Free-range eggs (12)", sku: "FH-3080", units: "241", revenue: "$1,084.50", share: "3.8%" },
      { name: "Cold brew coffee 250 ml", sku: "FH-4412", units: "205", revenue: "$820.00", share: "2.8%" },
      { name: "Tomatoes on the vine 500 g", sku: "FH-1750", units: "187", revenue: "$654.50", share: "2.3%" },
    ],
  },
  month: {
    kpis: [
      {
        id: "revenue",
        label: "Revenue",
        value: "$121,406.75",
        delta: 5.2,
        comparison: "vs. last month",
      },
      {
        id: "orders",
        label: "Orders",
        value: "3,518",
        delta: 4.4,
        comparison: "vs. last month",
      },
      {
        id: "basket",
        label: "Average basket",
        value: "$34.51",
        delta: 0.8,
        comparison: "vs. last month",
      },
      {
        id: "returns",
        label: "Returns",
        value: "96",
        delta: -3.0,
        comparison: "vs. last month",
        lowerIsBetter: true,
      },
    ],
    topProducts: [
      { name: "Sourdough loaf", sku: "FH-1001", units: "1,130", revenue: "$10,170.00", share: "8.4%" },
      { name: "Oat milk 1 L", sku: "FH-2214", units: "1,642", revenue: "$4,926.00", share: "4.1%" },
      { name: "Free-range eggs (12)", sku: "FH-3080", units: "1,055", revenue: "$4,747.50", share: "3.9%" },
      { name: "Cold brew coffee 250 ml", sku: "FH-4412", units: "868", revenue: "$3,472.00", share: "2.9%" },
      { name: "Tomatoes on the vine 500 g", sku: "FH-1750", units: "801", revenue: "$2,803.50", share: "2.3%" },
    ],
  },
}

function formatDelta(delta: number) {
  const sign = delta > 0 ? "+" : ""
  return `${sign}${delta.toFixed(1)}%`
}

function KpiCard({ kpi }: { kpi: Kpi }) {
  const isUp = kpi.delta >= 0
  const isGood = kpi.lowerIsBetter ? !isUp : isUp
  const Icon = isUp ? ArrowUpRight : ArrowDownRight

  return (
    <Card>
      <CardHeader>
        <CardDescription>{kpi.label}</CardDescription>
        <CardTitle className="text-3xl tabular-nums">{kpi.value}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant={isGood ? "success" : "destructive"}>
          <Icon aria-hidden="true" />
          {formatDelta(kpi.delta)}
        </Badge>
        <span className="text-muted-foreground">{kpi.comparison}</span>
      </CardContent>
    </Card>
  )
}

function SalesOverview({ data }: { data: PeriodData }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.kpis.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 5 products</CardTitle>
          <CardDescription>Ranked by revenue in this period</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="text-right">Units</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topProducts.map((product) => (
                <TableRow key={product.sku}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.units}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.revenue}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.share}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  )
}

export default function SalesDashboard() {
  const [period, setPeriod] = useState<Period>("today")

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">Sales dashboard, Store 01</p>
        </div>
        <Badge variant="warning">
          <Info aria-hidden="true" />
          Sample data
        </Badge>
      </header>

      <Tabs value={period} onValueChange={(value) => setPeriod(value as Period)}>
        <TabsList>
          {PERIOD_OPTIONS.map((option) => (
            <TabsTrigger key={option.value} value={option.value}>
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {PERIOD_OPTIONS.map((option) => (
          <TabsContent key={option.value} value={option.value} className="flex flex-col gap-6">
            <SalesOverview data={SALES_BY_PERIOD[option.value]} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
