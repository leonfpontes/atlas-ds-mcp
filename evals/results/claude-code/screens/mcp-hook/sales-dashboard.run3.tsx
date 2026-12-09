import { useState } from "react"
import { ArrowDownRight, ArrowUpRight, Receipt, RotateCcw, ShoppingBasket, Wallet } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Period = "today" | "week" | "month"

type Summary = {
  revenue: number
  orders: number
  averageBasket: number
  returns: number
  returnRate: number
}

type TopProduct = {
  name: string
  sku: string
  units: number
  revenue: number
  change: number
}

const PERIOD_LABELS: Record<Period, string> = {
  today: "Today",
  week: "This week",
  month: "This month",
}

const SUMMARY_BY_PERIOD: Record<Period, Summary> = {
  today: {
    revenue: 3842.5,
    orders: 126,
    averageBasket: 30.5,
    returns: 4,
    returnRate: 3.2,
  },
  week: {
    revenue: 24618.75,
    orders: 829,
    averageBasket: 29.7,
    returns: 27,
    returnRate: 3.3,
  },
  month: {
    revenue: 101240.0,
    orders: 3412,
    averageBasket: 29.67,
    returns: 118,
    returnRate: 3.5,
  },
}

const TOP_PRODUCTS_BY_PERIOD: Record<Period, TopProduct[]> = {
  today: [
    { name: "Oat milk, 1 L", sku: "DAI-1082", units: 97, revenue: 290.03, change: 12 },
    { name: "Sourdough loaf", sku: "BKR-2214", units: 64, revenue: 320.0, change: 6 },
    { name: "Free-range eggs, 12", sku: "DAI-1140", units: 58, revenue: 382.8, change: -4 },
    { name: "Fernhill cold brew, 330 ml", sku: "BEV-3301", units: 51, revenue: 229.5, change: 18 },
    { name: "Bananas, per kg", sku: "PRD-0457", units: 46, revenue: 124.2, change: -9 },
  ],
  week: [
    { name: "Free-range eggs, 12", sku: "DAI-1140", units: 421, revenue: 2779.0, change: 5 },
    { name: "Oat milk, 1 L", sku: "DAI-1082", units: 688, revenue: 2058.12, change: 9 },
    { name: "Sourdough loaf", sku: "BKR-2214", units: 402, revenue: 2010.0, change: -2 },
    { name: "Fernhill cold brew, 330 ml", sku: "BEV-3301", units: 355, revenue: 1597.5, change: 14 },
    { name: "Bananas, per kg", sku: "PRD-0457", units: 318, revenue: 858.6, change: -6 },
  ],
  month: [
    { name: "Oat milk, 1 L", sku: "DAI-1082", units: 2814, revenue: 8415.86, change: 7 },
    { name: "Free-range eggs, 12", sku: "DAI-1140", units: 1690, revenue: 11154.0, change: 3 },
    { name: "Sourdough loaf", sku: "BKR-2214", units: 1572, revenue: 7860.0, change: -1 },
    { name: "Fernhill cold brew, 330 ml", sku: "BEV-3301", units: 1408, revenue: 6336.0, change: 11 },
    { name: "Bananas, per kg", sku: "PRD-0457", units: 1295, revenue: 3496.5, change: -4 },
  ],
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const integer = new Intl.NumberFormat("en-US")

export default function SalesDashboard() {
  const [period, setPeriod] = useState<Period>("today")

  const summary = SUMMARY_BY_PERIOD[period]
  const topProducts = TOP_PRODUCTS_BY_PERIOD[period]
  const periodLabel = PERIOD_LABELS[period]

  const cards = [
    {
      key: "revenue",
      label: `Revenue ${periodLabel.toLowerCase()}`,
      value: currency.format(summary.revenue),
      hint: "Gross sales, after discounts",
      icon: Wallet,
    },
    {
      key: "orders",
      label: "Orders",
      value: integer.format(summary.orders),
      hint: `${periodLabel}, all tills and online`,
      icon: Receipt,
    },
    {
      key: "basket",
      label: "Average basket",
      value: currency.format(summary.averageBasket),
      hint: "Revenue per order",
      icon: ShoppingBasket,
    },
    {
      key: "returns",
      label: "Returns",
      value: integer.format(summary.returns),
      hint: `${summary.returnRate.toFixed(1)}% of orders`,
      icon: RotateCcw,
    },
  ]

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">Fernhill Market</h1>
            <Badge variant="warning">Example data</Badge>
          </div>
          <p className="text-sm text-muted-foreground">Sales dashboard</p>
        </div>
      </header>

      <Tabs
        value={period}
        onValueChange={(value) => setPeriod(value as Period)}
        className="flex flex-col gap-6"
      >
        <TabsList>
          {(Object.keys(PERIOD_LABELS) as Period[]).map((key) => (
            <TabsTrigger key={key} value={key}>
              {PERIOD_LABELS[key]}
            </TabsTrigger>
          ))}
        </TabsList>

        {(Object.keys(PERIOD_LABELS) as Period[]).map((key) => (
          <TabsContent key={key} value={key} className="flex flex-col gap-6">
            <section
              aria-label={`Summary, ${PERIOD_LABELS[key].toLowerCase()}`}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {cards.map((card) => {
                const Icon = card.icon
                return (
                  <Card key={card.key} className="gap-4">
                    <CardHeader>
                      <CardDescription>{card.label}</CardDescription>
                      <CardTitle className="text-2xl tabular-nums">{card.value}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span>{card.hint}</span>
                    </CardContent>
                  </Card>
                )
              })}
            </section>

            <Card>
              <CardHeader>
                <CardTitle>Top 5 products</CardTitle>
                <CardDescription>Ranked by revenue, {PERIOD_LABELS[key].toLowerCase()}</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableCaption>Top 5 products by revenue, {PERIOD_LABELS[key].toLowerCase()}</TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">Rank</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Units</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Change</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topProducts.map((product, index) => {
                      const Trend = product.change >= 0 ? ArrowUpRight : ArrowDownRight
                      return (
                        <TableRow key={product.sku}>
                          <TableCell className="tabular-nums text-muted-foreground">{index + 1}</TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium">{product.name}</span>
                              <span className="text-xs text-muted-foreground">{product.sku}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">{integer.format(product.units)}</TableCell>
                          <TableCell className="text-right tabular-nums">{currency.format(product.revenue)}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant={product.change >= 0 ? "success" : "destructive"}>
                              <Trend aria-hidden="true" />
                              {product.change >= 0 ? "+" : "−"}
                              {Math.abs(product.change)}%
                            </Badge>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </main>
  )
}
