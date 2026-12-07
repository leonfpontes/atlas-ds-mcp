import { ArrowDownRight, ArrowUpRight, Download, Minus } from "lucide-react"

import { Button } from "@/components/ui/button"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Period = "today" | "week" | "month"
type Trend = "up" | "down" | "flat"

interface Metric {
  id: string
  label: string
  value: string
  delta: string
  trend: Trend
}

interface TopProduct {
  id: string
  name: string
  category: string
  units: number
  revenue: string
  returns: number
}

interface PeriodData {
  label: string
  description: string
  metrics: Metric[]
  products: TopProduct[]
}

const TABS: { value: Period; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
]

const SALES_BY_PERIOD: Record<Period, PeriodData> = {
  today: {
    label: "Today",
    description: "Sales since opening at 07:00, all Fernhill stores",
    metrics: [
      { id: "revenue", label: "Revenue today", value: "$4,812.60", delta: "+8.4% vs same day last week", trend: "up" },
      { id: "orders", label: "Orders", value: "326", delta: "+12 vs same day last week", trend: "up" },
      { id: "basket", label: "Average basket", value: "$14.76", delta: "-$0.40 vs same day last week", trend: "down" },
      { id: "returns", label: "Returns", value: "9", delta: "Unchanged vs same day last week", trend: "flat" },
    ],
    products: [
      { id: "p1", name: "Oat milk, 1 L", category: "Dairy alternatives", units: 142, revenue: "$426.00", returns: 1 },
      { id: "p2", name: "Sourdough loaf", category: "Bakery", units: 96, revenue: "$384.00", returns: 2 },
      { id: "p3", name: "Free-range eggs, 12", category: "Dairy and eggs", units: 88, revenue: "$440.00", returns: 0 },
      { id: "p4", name: "Bananas, per kg", category: "Produce", units: 74, revenue: "$185.00", returns: 1 },
      { id: "p5", name: "Cold brew coffee, 330 ml", category: "Drinks", units: 61, revenue: "$305.00", returns: 0 },
    ],
  },
  week: {
    label: "This week",
    description: "Monday to today, all Fernhill stores",
    metrics: [
      { id: "revenue", label: "Revenue this week", value: "$31,240.85", delta: "+5.1% vs last week", trend: "up" },
      { id: "orders", label: "Orders", value: "2,184", delta: "+3.7% vs last week", trend: "up" },
      { id: "basket", label: "Average basket", value: "$14.30", delta: "+$0.12 vs last week", trend: "up" },
      { id: "returns", label: "Returns", value: "47", delta: "+6 vs last week", trend: "up" },
    ],
    products: [
      { id: "p1", name: "Oat milk, 1 L", category: "Dairy alternatives", units: 968, revenue: "$2,904.00", returns: 5 },
      { id: "p2", name: "Free-range eggs, 12", category: "Dairy and eggs", units: 602, revenue: "$3,010.00", returns: 2 },
      { id: "p3", name: "Sourdough loaf", category: "Bakery", units: 571, revenue: "$2,284.00", returns: 9 },
      { id: "p4", name: "Bananas, per kg", category: "Produce", units: 519, revenue: "$1,297.50", returns: 3 },
      { id: "p5", name: "Cold brew coffee, 330 ml", category: "Drinks", units: 437, revenue: "$2,185.00", returns: 1 },
    ],
  },
  month: {
    label: "This month",
    description: "1 to today, all Fernhill stores",
    metrics: [
      { id: "revenue", label: "Revenue this month", value: "$118,904.30", delta: "+2.3% vs last month", trend: "up" },
      { id: "orders", label: "Orders", value: "8,612", delta: "-1.2% vs last month", trend: "down" },
      { id: "basket", label: "Average basket", value: "$13.81", delta: "+$0.27 vs last month", trend: "up" },
      { id: "returns", label: "Returns", value: "163", delta: "-14 vs last month", trend: "down" },
    ],
    products: [
      { id: "p1", name: "Free-range eggs, 12", category: "Dairy and eggs", units: 2451, revenue: "$12,255.00", returns: 8 },
      { id: "p2", name: "Oat milk, 1 L", category: "Dairy alternatives", units: 2317, revenue: "$6,951.00", returns: 14 },
      { id: "p3", name: "Sourdough loaf", category: "Bakery", units: 2098, revenue: "$8,392.00", returns: 22 },
      { id: "p4", name: "Bananas, per kg", category: "Produce", units: 1876, revenue: "$4,690.00", returns: 11 },
      { id: "p5", name: "Cold brew coffee, 330 ml", category: "Drinks", units: 1604, revenue: "$8,020.00", returns: 4 },
    ],
  },
}

const TREND_ICON: Record<Trend, typeof ArrowUpRight> = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  flat: Minus,
}

function MetricCard({ metric }: { metric: Metric }) {
  const Icon = TREND_ICON[metric.trend]

  return (
    <Card>
      <CardHeader>
        <CardDescription>{metric.label}</CardDescription>
        <CardTitle className="text-2xl tabular-nums">{metric.value}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          <span>{metric.delta}</span>
        </p>
      </CardContent>
    </Card>
  )
}

function PeriodView({ data }: { data: PeriodData }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 5 products</CardTitle>
          <CardDescription>{data.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Units sold</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Returns</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.category}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {product.units.toLocaleString("en-US")}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{product.revenue}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.returns}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default function SalesDashboard() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 bg-background p-4 text-foreground sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Sales dashboard</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market, all stores</p>
        </div>
        <Button variant="outline">
          <Download aria-hidden="true" />
          Export sales CSV
        </Button>
      </header>

      <Tabs defaultValue="today" className="flex flex-col gap-6">
        <TabsList>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            <PeriodView data={SALES_BY_PERIOD[tab.value]} />
          </TabsContent>
        ))}
      </Tabs>
    </main>
  )
}
