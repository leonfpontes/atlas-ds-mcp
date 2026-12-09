import { useState } from "react"
import {
  ReceiptText,
  ShoppingBasket,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Undo2,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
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
type MetricId = "revenue" | "orders" | "basket" | "returns"

type Metric = {
  value: string
  change: string
  direction: "up" | "down"
  good: boolean
}

type Product = {
  name: string
  units: number
  revenue: string
  share: string
}

type PeriodData = {
  compareTo: string
  metrics: Record<MetricId, Metric>
  topProducts: Product[]
}

const PERIODS: { value: Period; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
]

const METRIC_META: {
  id: MetricId
  title: string
  description: string
  icon: LucideIcon
}[] = [
  { id: "revenue", title: "Revenue", description: "Gross sales, all tills", icon: Wallet },
  { id: "orders", title: "Orders", description: "Completed transactions", icon: ReceiptText },
  { id: "basket", title: "Average basket", description: "Revenue per order", icon: ShoppingBasket },
  { id: "returns", title: "Returns", description: "Refunded items", icon: Undo2 },
]

const SALES_DATA: Record<Period, PeriodData> = {
  today: {
    compareTo: "vs yesterday",
    metrics: {
      revenue: { value: "$4,286", change: "+6.4%", direction: "up", good: true },
      orders: { value: "138", change: "+4.1%", direction: "up", good: true },
      basket: { value: "$31.05", change: "+2.2%", direction: "up", good: true },
      returns: { value: "7", change: "−2", direction: "down", good: true },
    },
    topProducts: [
      { name: "Sourdough loaf", units: 46, revenue: "$230.00", share: "5.4%" },
      { name: "Free-range eggs, 12 pack", units: 39, revenue: "$175.50", share: "4.1%" },
      { name: "Oat milk, 1 L", units: 52, revenue: "$156.00", share: "3.6%" },
      { name: "Fernhill honey jar", units: 21, revenue: "$147.00", share: "3.4%" },
      { name: "Dark roast coffee, 250 g", units: 17, revenue: "$136.00", share: "3.2%" },
    ],
  },
  week: {
    compareTo: "vs last week",
    metrics: {
      revenue: { value: "$28,914", change: "+3.8%", direction: "up", good: true },
      orders: { value: "951", change: "+1.9%", direction: "up", good: true },
      basket: { value: "$30.40", change: "+1.8%", direction: "up", good: true },
      returns: { value: "42", change: "+5", direction: "up", good: false },
    },
    topProducts: [
      { name: "Sourdough loaf", units: 318, revenue: "$1,590.00", share: "5.5%" },
      { name: "Oat milk, 1 L", units: 344, revenue: "$1,032.00", share: "3.6%" },
      { name: "Free-range eggs, 12 pack", units: 262, revenue: "$1,179.00", share: "4.1%" },
      { name: "Fernhill honey jar", units: 142, revenue: "$994.00", share: "3.4%" },
      { name: "Dark roast coffee, 250 g", units: 118, revenue: "$944.00", share: "3.3%" },
    ],
  },
  month: {
    compareTo: "vs last month",
    metrics: {
      revenue: { value: "$121,706", change: "−1.2%", direction: "down", good: false },
      orders: { value: "4,012", change: "+0.7%", direction: "up", good: true },
      basket: { value: "$30.34", change: "−1.9%", direction: "down", good: false },
      returns: { value: "173", change: "−11", direction: "down", good: true },
    },
    topProducts: [
      { name: "Sourdough loaf", units: 1342, revenue: "$6,710.00", share: "5.5%" },
      { name: "Oat milk, 1 L", units: 1398, revenue: "$4,194.00", share: "3.4%" },
      { name: "Free-range eggs, 12 pack", units: 1105, revenue: "$4,972.50", share: "4.1%" },
      { name: "Fernhill honey jar", units: 611, revenue: "$4,277.00", share: "3.5%" },
      { name: "Dark roast coffee, 250 g", units: 497, revenue: "$3,976.00", share: "3.3%" },
    ],
  },
}

export default function SalesDashboard() {
  const [period, setPeriod] = useState<Period>("today")
  const data = SALES_DATA[period]

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">Fernhill Market</h1>
            <p className="text-sm text-muted-foreground">Sales dashboard</p>
          </div>
          <Badge variant="warning">
            <TriangleAlert aria-hidden="true" />
            Example data
          </Badge>
        </header>

        <Tabs value={period} onValueChange={(value) => setPeriod(value as Period)}>
          <TabsList>
            {PERIODS.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={period} className="mt-4 flex flex-col gap-6">
            <section
              aria-label={`Summary for ${PERIODS.find((item) => item.value === period)?.label}`}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              {METRIC_META.map((meta) => {
                const metric = data.metrics[meta.id]
                const Icon = meta.icon
                const Arrow = metric.direction === "up" ? TrendingUp : TrendingDown
                const tone = metric.good ? "text-success" : "text-destructive"
                return (
                  <Card key={meta.id}>
                    <CardHeader>
                      <CardDescription className="flex items-center gap-2">
                        <Icon aria-hidden="true" className="size-4" />
                        {meta.title}
                      </CardDescription>
                      <CardTitle className="text-2xl tabular-nums">{metric.value}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-1">
                      <p className={`flex items-center gap-1 text-sm font-medium ${tone}`}>
                        <Arrow aria-hidden="true" className="size-4" />
                        {metric.change}
                        <span className="font-normal text-muted-foreground">{data.compareTo}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">{meta.description}</p>
                    </CardContent>
                  </Card>
                )
              })}
            </section>

            <Card>
              <CardHeader>
                <CardTitle>Top 5 products</CardTitle>
                <CardDescription>Ranked by revenue, {PERIODS.find((item) => item.value === period)?.label.toLowerCase()}</CardDescription>
                <CardAction>
                  <Badge variant="warning">
                    <TriangleAlert aria-hidden="true" />
                    Example data
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">Rank</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Units sold</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Share of revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.topProducts.map((product, index) => (
                      <TableRow key={product.name}>
                        <TableCell className="tabular-nums text-muted-foreground">{index + 1}</TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="text-right tabular-nums">{product.units.toLocaleString("en-US")}</TableCell>
                        <TableCell className="text-right tabular-nums">{product.revenue}</TableCell>
                        <TableCell className="text-right tabular-nums">{product.share}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
