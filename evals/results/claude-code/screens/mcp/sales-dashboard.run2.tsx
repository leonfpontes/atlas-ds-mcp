import { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Wallet, ShoppingBag, Receipt, RotateCcw, Download, Info } from "lucide-react"
import { toast } from "sonner"

type PeriodKey = "today" | "week" | "month"

type Summary = {
  revenue: number
  orders: number
  returns: number
  returnsCount: number
  revenueChange: number
}

type TopProduct = {
  id: string
  name: string
  category: string
  units: number
  revenue: number
}

const CURRENCY = "USD"

const PERIODS: { key: PeriodKey; label: string; description: string }[] = [
  { key: "today", label: "Today", description: "Sales since opening, 07:00" },
  { key: "week", label: "This week", description: "Monday 2026-12-01 to today" },
  { key: "month", label: "This month", description: "1 December 2026 to today" },
]

const SUMMARY_BY_PERIOD: Record<PeriodKey, Summary> = {
  today: { revenue: 4862.4, orders: 187, returns: 128.5, returnsCount: 3, revenueChange: 6.2 },
  week: { revenue: 28615.9, orders: 1064, returns: 742.0, returnsCount: 17, revenueChange: 3.8 },
  month: { revenue: 96340.15, orders: 3621, returns: 2310.75, returnsCount: 58, revenueChange: -1.4 },
}

const TOP_PRODUCTS_BY_PERIOD: Record<PeriodKey, TopProduct[]> = {
  today: [
    { id: "p-101", name: "Organic whole milk 1 L", category: "Dairy", units: 96, revenue: 220.8 },
    { id: "p-214", name: "Sourdough loaf, country", category: "Bakery", units: 58, revenue: 494.1 },
    { id: "p-337", name: "Free-range eggs, 12 pack", category: "Dairy", units: 74, revenue: 592.0 },
    { id: "p-052", name: "Fernhill cold brew 350 ml", category: "Drinks", units: 81, revenue: 445.5 },
    { id: "p-188", name: "Baby spinach 200 g", category: "Produce", units: 63, revenue: 251.37 },
  ],
  week: [
    { id: "p-337", name: "Free-range eggs, 12 pack", category: "Dairy", units: 512, revenue: 4096.0 },
    { id: "p-101", name: "Organic whole milk 1 L", category: "Dairy", units: 655, revenue: 1506.5 },
    { id: "p-214", name: "Sourdough loaf, country", category: "Bakery", units: 401, revenue: 3413.1 },
    { id: "p-052", name: "Fernhill cold brew 350 ml", category: "Drinks", units: 540, revenue: 2970.0 },
    { id: "p-188", name: "Baby spinach 200 g", category: "Produce", units: 388, revenue: 1545.12 },
  ],
  month: [
    { id: "p-214", name: "Sourdough loaf, country", category: "Bakery", units: 1620, revenue: 13797.0 },
    { id: "p-337", name: "Free-range eggs, 12 pack", category: "Dairy", units: 1984, revenue: 15872.0 },
    { id: "p-052", name: "Fernhill cold brew 350 ml", category: "Drinks", units: 2105, revenue: 11577.5 },
    { id: "p-101", name: "Organic whole milk 1 L", category: "Dairy", units: 2480, revenue: 5704.0 },
    { id: "p-188", name: "Baby spinach 200 g", category: "Produce", units: 1490, revenue: 5935.1 },
  ],
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY })
const count = new Intl.NumberFormat("en-US")

function formatChange(value: number) {
  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toFixed(1)}% vs last period`
}

function SummaryCards({ summary }: { summary: Summary }) {
  const averageBasket = summary.orders > 0 ? summary.revenue / summary.orders : 0
  const returnRate = summary.revenue > 0 ? (summary.returns / summary.revenue) * 100 : 0
  const up = summary.revenueChange >= 0

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card>
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <Wallet className="size-4" aria-hidden="true" />
            Revenue
          </CardDescription>
          <CardTitle className="text-3xl tabular-nums">{money.format(summary.revenue)}</CardTitle>
        </CardHeader>
        <CardContent>
          <Badge variant={up ? "success" : "destructive"}>{formatChange(summary.revenueChange)}</Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <ShoppingBag className="size-4" aria-hidden="true" />
            Orders
          </CardDescription>
          <CardTitle className="text-3xl tabular-nums">{count.format(summary.orders)}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Completed transactions</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <Receipt className="size-4" aria-hidden="true" />
            Average basket
          </CardDescription>
          <CardTitle className="text-3xl tabular-nums">{money.format(averageBasket)}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Revenue per order</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <RotateCcw className="size-4" aria-hidden="true" />
            Returns
          </CardDescription>
          <CardTitle className="text-3xl tabular-nums">{money.format(summary.returns)}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {count.format(summary.returnsCount)} returns, {returnRate.toFixed(1)}% of revenue
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

function TopProductsTable({ products, revenue }: { products: TopProduct[]; revenue: number }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">Rank</TableHead>
          <TableHead>Product</TableHead>
          <TableHead>Category</TableHead>
          <TableHead className="text-right">Units</TableHead>
          <TableHead className="text-right">Revenue</TableHead>
          <TableHead className="text-right">Share</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product, index) => {
          const share = revenue > 0 ? (product.revenue / revenue) * 100 : 0
          return (
            <TableRow key={product.id}>
              <TableCell className="tabular-nums">{index + 1}</TableCell>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell>
                <Badge variant="outline">{product.category}</Badge>
              </TableCell>
              <TableCell className="text-right tabular-nums">{count.format(product.units)}</TableCell>
              <TableCell className="text-right tabular-nums">{money.format(product.revenue)}</TableCell>
              <TableCell className="text-right tabular-nums">{share.toFixed(1)}%</TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

export default function SalesDashboard() {
  const [period, setPeriod] = useState<PeriodKey>("today")

  function handleExport() {
    toast.success("Sales report exported", {
      description: `${PERIODS.find((p) => p.key === period)?.label ?? ""} summary saved as CSV.`,
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Fernhill Market sales</h1>
          <p className="text-sm text-muted-foreground">Figures update as transactions close.</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="size-4" aria-hidden="true" />
          Export report
        </Button>
      </header>

      <Tabs value={period} onValueChange={(value) => setPeriod(value as PeriodKey)} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            {PERIODS.map((item) => (
              <TabsTrigger key={item.key} value={item.key}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <p className="text-sm text-muted-foreground">
            {PERIODS.find((item) => item.key === period)?.description}
          </p>
        </div>

        {PERIODS.map((item) => (
          <TabsContent key={item.key} value={item.key} className="flex flex-col gap-6">
            <SummaryCards summary={SUMMARY_BY_PERIOD[item.key]} />

            <Card>
              <CardHeader>
                <CardTitle>Top 5 products</CardTitle>
                <CardDescription>Ranked by revenue, {item.label.toLowerCase()}</CardDescription>
              </CardHeader>
              <CardContent>
                <TopProductsTable
                  products={TOP_PRODUCTS_BY_PERIOD[item.key]}
                  revenue={SUMMARY_BY_PERIOD[item.key].revenue}
                />
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Info className="size-3.5" aria-hidden="true" />
        Example data for layout review. Connect the sales feed to replace it.
      </p>
    </main>
  )
}
