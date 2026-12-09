import { useState } from "react"
import {
  Banknote,
  Download,
  Receipt,
  RotateCcw,
  ShoppingBag,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Period = "today" | "week" | "month"

type TopProduct = {
  name: string
  sku: string
  units: number
  revenue: number
  share: number
}

type PeriodStats = {
  revenue: number
  revenueChange: number
  orders: number
  ordersChange: number
  averageBasket: number
  basketChange: number
  returns: number
  returnsChange: number
  topProducts: TopProduct[]
}

const PERIOD_LABELS: Record<Period, string> = {
  today: "Today",
  week: "This week",
  month: "This month",
}

const PERIOD_DESCRIPTIONS: Record<Period, string> = {
  today: "Sales since opening at 07:00",
  week: "Monday to today",
  month: "1 to 7 December",
}

// Example data only. Replace with the sales API before go-live.
const SALES_BY_PERIOD: Record<Period, PeriodStats> = {
  today: {
    revenue: 4286.5,
    revenueChange: 6.2,
    orders: 143,
    ordersChange: 4.1,
    averageBasket: 29.98,
    basketChange: 2.0,
    returns: 3,
    returnsChange: -1.4,
    topProducts: [
      { name: "Sourdough loaf", sku: "BK-1021", units: 96, revenue: 528.0, share: 12.3 },
      { name: "Oat milk 1 L", sku: "DR-2207", units: 188, revenue: 395.4, share: 9.2 },
      { name: "Free-range eggs x12", sku: "DR-3110", units: 74, revenue: 370.0, share: 8.6 },
      { name: "Cold brew coffee 250 ml", sku: "CF-4418", units: 61, revenue: 317.2, share: 7.4 },
      { name: "Organic bananas 1 kg", sku: "PR-0932", units: 79, revenue: 213.3, share: 5.0 },
    ],
  },
  week: {
    revenue: 26914.0,
    revenueChange: 3.8,
    orders: 912,
    ordersChange: 2.7,
    averageBasket: 29.51,
    basketChange: 1.0,
    returns: 17,
    returnsChange: 0.6,
    topProducts: [
      { name: "Sourdough loaf", sku: "BK-1021", units: 603, revenue: 3316.0, share: 12.3 },
      { name: "Oat milk 1 L", sku: "DR-2207", units: 1182, revenue: 2483.6, share: 9.2 },
      { name: "Free-range eggs x12", sku: "DR-3110", units: 462, revenue: 2310.0, share: 8.6 },
      { name: "Cold brew coffee 250 ml", sku: "CF-4418", units: 391, revenue: 2033.2, share: 7.6 },
      { name: "Organic bananas 1 kg", sku: "PR-0932", units: 512, revenue: 1382.4, share: 5.1 },
    ],
  },
  month: {
    revenue: 118402.75,
    revenueChange: -2.1,
    orders: 4017,
    ordersChange: -1.3,
    averageBasket: 29.47,
    basketChange: -0.8,
    returns: 64,
    returnsChange: 4.9,
    topProducts: [
      { name: "Sourdough loaf", sku: "BK-1021", units: 2544, revenue: 13992.0, share: 11.8 },
      { name: "Oat milk 1 L", sku: "DR-2207", units: 4810, revenue: 10105.0, share: 8.5 },
      { name: "Free-range eggs x12", sku: "DR-3110", units: 1906, revenue: 9530.0, share: 8.1 },
      { name: "Cold brew coffee 250 ml", sku: "CF-4418", units: 1622, revenue: 8434.4, share: 7.1 },
      { name: "Organic bananas 1 kg", sku: "PR-0932", units: 2110, revenue: 5698.0, share: 4.8 },
    ],
  },
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

function formatChange(value: number) {
  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`
}

function ChangeBadge({ value }: { value: number }) {
  // Neutral label: the change is stated in text, not signalled by colour.
  return (
    <Badge variant="outline">
      {formatChange(value)} vs previous period
    </Badge>
  )
}

export default function SalesDashboard() {
  const [period, setPeriod] = useState<Period>("today")
  const stats = SALES_BY_PERIOD[period]

  const summaryCards = [
    {
      title: "Revenue",
      value: currency.format(stats.revenue),
      change: stats.revenueChange,
      icon: Banknote,
    },
    {
      title: "Orders",
      value: stats.orders.toLocaleString("en-US"),
      change: stats.ordersChange,
      icon: ShoppingBag,
    },
    {
      title: "Average basket",
      value: currency.format(stats.averageBasket),
      change: stats.basketChange,
      icon: Receipt,
    },
    {
      title: "Returns",
      value: stats.returns.toLocaleString("en-US"),
      change: stats.returnsChange,
      icon: RotateCcw,
    },
  ]

  function handleExport() {
    toast.success(`Export started for ${PERIOD_LABELS[period].toLowerCase()}`, {
      description: "You will get a notification when the CSV is ready.",
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Sales dashboard</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market · {PERIOD_DESCRIPTIONS[period]}</p>
        </div>
        <Badge variant="warning">
          <TriangleAlert aria-hidden="true" />
          Example data
        </Badge>
      </header>

      <Tabs
        value={period}
        onValueChange={(value) => setPeriod(value as Period)}
        className="gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="today">{PERIOD_LABELS.today}</TabsTrigger>
            <TabsTrigger value="week">{PERIOD_LABELS.week}</TabsTrigger>
            <TabsTrigger value="month">{PERIOD_LABELS.month}</TabsTrigger>
          </TabsList>
          <Button variant="outline" onClick={handleExport}>
            <Download aria-hidden="true" />
            Export CSV
          </Button>
        </div>

        {(["today", "week", "month"] as const).map((key) => (
          <TabsContent key={key} value={key} className="flex flex-col gap-6">
            <section
              aria-label={`Summary for ${PERIOD_LABELS[key].toLowerCase()}`}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {summaryCards.map((card) => {
                const Icon = card.icon
                return (
                  <Card key={card.title}>
                    <CardHeader>
                      <CardDescription>{card.title}</CardDescription>
                      <CardAction>
                        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                      </CardAction>
                      <CardTitle className="text-2xl font-semibold tabular-nums">
                        {card.value}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ChangeBadge value={card.change} />
                    </CardContent>
                  </Card>
                )
              })}
            </section>
          </TabsContent>
        ))}
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Top 5 products</CardTitle>
          <CardDescription>Ranked by revenue, {PERIOD_LABELS[period].toLowerCase()}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableCaption>
              Top 5 products by revenue, {PERIOD_LABELS[period].toLowerCase()}
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Rank</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="text-right">Units</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.topProducts.map((product, index) => (
                <TableRow key={product.sku}>
                  <TableCell className="tabular-nums">{index + 1}</TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {product.units.toLocaleString("en-US")}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {currency.format(product.revenue)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {percent.format(product.share / 100)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
