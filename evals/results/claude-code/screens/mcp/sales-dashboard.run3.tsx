import { useState, type ReactNode } from "react"
import { toast } from "sonner"
import { CircleDollarSign, Download, Receipt, RotateCcw, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

type Period = "today" | "week" | "month"

type TopProduct = {
  name: string
  sku: string
  unitsSold: number
  revenue: number
  shareOfRevenue: number
}

type PeriodSummary = {
  revenue: number
  orders: number
  averageBasket: number
  returns: number
  returnsValue: number
  comparison: string
  topProducts: TopProduct[]
}

const PERIOD_LABELS: Record<Period, string> = {
  today: "Today",
  week: "This week",
  month: "This month",
}

const PERIOD_COMPARISON: Record<Period, string> = {
  today: "vs. same day last week",
  week: "vs. last week",
  month: "vs. last month",
}

const SALES_BY_PERIOD: Record<Period, PeriodSummary> = {
  today: {
    revenue: 4826.5,
    orders: 143,
    averageBasket: 33.76,
    returns: 4,
    returnsValue: 118.0,
    comparison: "+8.2%",
    topProducts: [
      { name: "Fernhill Sourdough Loaf", sku: "BK-1001", unitsSold: 96, revenue: 672.0, shareOfRevenue: 13.9 },
      { name: "Cold-Pressed Apple Juice 1L", sku: "DR-2148", unitsSold: 74, revenue: 518.0, shareOfRevenue: 10.7 },
      { name: "Free-Range Eggs (12 pack)", sku: "DA-3310", unitsSold: 68, revenue: 476.0, shareOfRevenue: 9.9 },
      { name: "Organic Oat Milk 1L", sku: "DR-2205", unitsSold: 61, revenue: 427.0, shareOfRevenue: 8.8 },
      { name: "Hand-Rolled Dark Chocolate Bar", sku: "SN-4402", unitsSold: 57, revenue: 399.0, shareOfRevenue: 8.3 },
    ],
  },
  week: {
    revenue: 28914.25,
    orders: 871,
    averageBasket: 33.19,
    returns: 22,
    returnsValue: 684.5,
    comparison: "+4.6%",
    topProducts: [
      { name: "Fernhill Sourdough Loaf", sku: "BK-1001", unitsSold: 583, revenue: 4081.0, shareOfRevenue: 14.1 },
      { name: "Free-Range Eggs (12 pack)", sku: "DA-3310", unitsSold: 462, revenue: 3234.0, shareOfRevenue: 11.2 },
      { name: "Cold-Pressed Apple Juice 1L", sku: "DR-2148", unitsSold: 431, revenue: 3017.0, shareOfRevenue: 10.4 },
      { name: "Organic Oat Milk 1L", sku: "DR-2205", unitsSold: 388, revenue: 2716.0, shareOfRevenue: 9.4 },
      { name: "Hand-Rolled Dark Chocolate Bar", sku: "SN-4402", unitsSold: 344, revenue: 2408.0, shareOfRevenue: 8.3 },
    ],
  },
  month: {
    revenue: 118402.8,
    orders: 3562,
    averageBasket: 33.24,
    returns: 91,
    returnsValue: 2871.4,
    comparison: "-1.9%",
    topProducts: [
      { name: "Fernhill Sourdough Loaf", sku: "BK-1001", unitsSold: 2394, revenue: 16758.0, shareOfRevenue: 14.2 },
      { name: "Free-Range Eggs (12 pack)", sku: "DA-3310", unitsSold: 1872, revenue: 13104.0, shareOfRevenue: 11.1 },
      { name: "Cold-Pressed Apple Juice 1L", sku: "DR-2148", unitsSold: 1786, revenue: 12502.0, shareOfRevenue: 10.6 },
      { name: "Organic Oat Milk 1L", sku: "DR-2205", unitsSold: 1549, revenue: 10843.0, shareOfRevenue: 9.2 },
      { name: "Hand-Rolled Dark Chocolate Bar", sku: "SN-4402", unitsSold: 1385, revenue: 9695.0, shareOfRevenue: 8.2 },
    ],
  },
}

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })
const integer = new Intl.NumberFormat("en-GB")

function SummaryCard({
  title,
  description,
  value,
  footnote,
  icon,
}: {
  title: string
  description: string
  value: string
  footnote: string
  icon: ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardAction>{icon}</CardAction>
        <CardTitle className="text-3xl font-semibold tabular-nums">{value}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{description}</p>
        <p className="mt-1 text-xs text-muted-foreground">{footnote}</p>
      </CardContent>
    </Card>
  )
}

function PeriodView({ period }: { period: Period }) {
  const data = SALES_BY_PERIOD[period]
  const label = PERIOD_LABELS[period]
  const comparison = PERIOD_COMPARISON[period]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title={`Revenue, ${label.toLowerCase()}`}
          description={`${data.comparison} ${comparison}`}
          value={currency.format(data.revenue)}
          footnote="Gross sales, incl. VAT"
          icon={<CircleDollarSign className="size-4 text-muted-foreground" aria-hidden="true" />}
        />
        <SummaryCard
          title={`Orders, ${label.toLowerCase()}`}
          description={`${integer.format(data.orders)} completed transactions`}
          value={integer.format(data.orders)}
          footnote="Paid orders at the till and online"
          icon={<ShoppingBag className="size-4 text-muted-foreground" aria-hidden="true" />}
        />
        <SummaryCard
          title={`Average basket, ${label.toLowerCase()}`}
          description="Revenue divided by orders"
          value={currency.format(data.averageBasket)}
          footnote="Per order"
          icon={<Receipt className="size-4 text-muted-foreground" aria-hidden="true" />}
        />
        <SummaryCard
          title={`Returns, ${label.toLowerCase()}`}
          description={`${integer.format(data.returns)} items returned`}
          value={currency.format(data.returnsValue)}
          footnote="Refunded value"
          icon={<RotateCcw className="size-4 text-muted-foreground" aria-hidden="true" />}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 5 products</CardTitle>
          <CardDescription>Ranked by revenue, {label.toLowerCase()}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Rank</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="text-right">Units sold</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topProducts.map((product, index) => (
                <TableRow key={product.sku}>
                  <TableCell className="tabular-nums">{index + 1}</TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{product.sku}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{integer.format(product.unitsSold)}</TableCell>
                  <TableCell className="text-right tabular-nums">{currency.format(product.revenue)}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.shareOfRevenue.toFixed(1)}%</TableCell>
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
  const [period, setPeriod] = useState<Period>("today")

  function handleExport() {
    toast.success(`Sales export for ${PERIOD_LABELS[period].toLowerCase()} started`)
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Fernhill Market sales</h1>
          <p className="text-sm text-muted-foreground">Sales performance across the till and online orders</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download aria-hidden="true" />
          Export CSV
        </Button>
      </header>

      <Tabs value={period} onValueChange={(value) => setPeriod(value as Period)}>
        <TabsList>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="week">This week</TabsTrigger>
          <TabsTrigger value="month">This month</TabsTrigger>
        </TabsList>
        <TabsContent value="today">
          <PeriodView period="today" />
        </TabsContent>
        <TabsContent value="week">
          <PeriodView period="week" />
        </TabsContent>
        <TabsContent value="month">
          <PeriodView period="month" />
        </TabsContent>
      </Tabs>
    </main>
  )
}
