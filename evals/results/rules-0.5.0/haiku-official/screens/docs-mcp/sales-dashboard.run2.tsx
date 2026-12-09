import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { useState } from "react"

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type PeriodKey = "today" | "week" | "month"

type Product = {
  name: string
  category: string
  units: number
  revenue: number
}

type PeriodData = {
  label: string
  description: string
  revenue: number
  orders: number
  returns: number
  // Change against the previous comparable period, in percent.
  change: {
    revenue: number
    orders: number
    basket: number
    returns: number
  }
  topProducts: Product[]
}

const STORE_NAME = "Fernhill Market"

const PERIODS: { value: PeriodKey; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
]

const SALES_BY_PERIOD: Record<PeriodKey, PeriodData> = {
  today: {
    label: "Today",
    description: "Sales since opening at 06:00, compared with the same weekday last week.",
    revenue: 4812.5,
    orders: 186,
    returns: 7,
    change: { revenue: 6.2, orders: 4.1, basket: 2.0, returns: -12.5 },
    topProducts: [
      { name: "Sourdough loaf", category: "Bakery", units: 58, revenue: 522.0 },
      { name: "Organic bananas 1 kg", category: "Produce", units: 71, revenue: 170.4 },
      { name: "Oat milk 1 L", category: "Dairy & chilled", units: 64, revenue: 153.6 },
      { name: "Free-range eggs, 12 pack", category: "Dairy & chilled", units: 49, revenue: 245.0 },
      { name: "Cold brew coffee 330 ml", category: "Drinks", units: 39, revenue: 136.5 },
    ],
  },
  week: {
    label: "This week",
    description: "Monday to today, compared with the same days last week.",
    revenue: 28640,
    orders: 1094,
    returns: 31,
    change: { revenue: 3.8, orders: 1.9, basket: 1.9, returns: 8.4 },
    topProducts: [
      { name: "Sourdough loaf", category: "Bakery", units: 342, revenue: 3078.0 },
      { name: "Free-range eggs, 12 pack", category: "Dairy & chilled", units: 296, revenue: 1480.0 },
      { name: "Organic bananas 1 kg", category: "Produce", units: 415, revenue: 996.0 },
      { name: "Oat milk 1 L", category: "Dairy & chilled", units: 377, revenue: 905.0 },
      { name: "Cold brew coffee 330 ml", category: "Drinks", units: 231, revenue: 808.5 },
    ],
  },
  month: {
    label: "This month",
    description: "1 to today, compared with the same period last month.",
    revenue: 121350,
    orders: 4702,
    returns: 142,
    change: { revenue: -1.4, orders: -2.2, basket: 0.8, returns: 3.1 },
    topProducts: [
      { name: "Sourdough loaf", category: "Bakery", units: 1460, revenue: 13140.0 },
      { name: "Free-range eggs, 12 pack", category: "Dairy & chilled", units: 1245, revenue: 6225.0 },
      { name: "Organic bananas 1 kg", category: "Produce", units: 1788, revenue: 4291.2 },
      { name: "Oat milk 1 L", category: "Dairy & chilled", units: 1610, revenue: 3864.0 },
      { name: "Cold brew coffee 330 ml", category: "Drinks", units: 967, revenue: 3384.5 },
    ],
  },
}

const currency0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const currency2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const integer = new Intl.NumberFormat("en-US")

function formatChange(value: number) {
  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toFixed(1)}%`
}

function ChangeLine({ value, invert = false }: { value: number; invert?: boolean }) {
  const isUp = value >= 0
  const isGood = invert ? !isUp : isUp
  const Icon = isUp ? ArrowUpRight : ArrowDownRight
  const tone = isGood ? "text-success" : "text-destructive"

  return (
    <p className={`flex items-center gap-1 text-sm ${tone}`}>
      <Icon className="size-4" aria-hidden="true" />
      <span className="font-medium tabular-nums">{formatChange(value)}</span>
      <span className="text-muted-foreground">vs previous</span>
    </p>
  )
}

function SummaryCard({
  label,
  value,
  change,
  invert = false,
  hint,
}: {
  label: string
  value: string
  change: number
  invert?: boolean
  hint?: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">{value}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <ChangeLine value={change} invert={invert} />
        {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  )
}

function PeriodView({ period }: { period: PeriodKey }) {
  const data = SALES_BY_PERIOD[period]
  const basket = data.orders > 0 ? data.revenue / data.orders : 0
  const returnRate = data.orders > 0 ? (data.returns / data.orders) * 100 : 0

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Revenue"
          value={currency0.format(data.revenue)}
          change={data.change.revenue}
          hint={data.label}
        />
        <SummaryCard
          label="Orders"
          value={integer.format(data.orders)}
          change={data.change.orders}
          hint={data.label}
        />
        <SummaryCard
          label="Average basket"
          value={currency2.format(basket)}
          change={data.change.basket}
          hint="Revenue per order"
        />
        <SummaryCard
          label="Returns"
          value={integer.format(data.returns)}
          change={data.change.returns}
          invert
          hint={`${returnRate.toFixed(1)}% of orders`}
        />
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
                <TableHead className="w-12">Rank</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Units</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topProducts.map((product, index) => {
                const share = data.revenue > 0 ? (product.revenue / data.revenue) * 100 : 0
                return (
                  <TableRow key={product.name}>
                    <TableCell className="tabular-nums">
                      <Badge variant="outline">{index + 1}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="text-muted-foreground">{product.category}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {integer.format(product.units)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currency2.format(product.revenue)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {share.toFixed(1)}%
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default function FernhillSalesDashboard() {
  const [period, setPeriod] = useState<PeriodKey>("today")

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold">Sales dashboard</h1>
      </header>

      <Tabs value={period} onValueChange={(value) => setPeriod(value as PeriodKey)}>
        <TabsList>
          {PERIODS.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {PERIODS.map((item) => (
          <TabsContent key={item.value} value={item.value} className="mt-6">
            <PeriodView period={item.value} />
          </TabsContent>
        ))}
      </Tabs>
    </main>
  )
}
