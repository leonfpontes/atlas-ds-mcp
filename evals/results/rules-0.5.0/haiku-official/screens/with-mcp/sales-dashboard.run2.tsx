import { CircleAlert, Receipt, RotateCcw, ShoppingBag, ShoppingCart, TrendingDown, TrendingUp } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Period = "today" | "week" | "month"

type Metric = {
  value: string
  change: string
  up: boolean
  good: boolean
}

type Product = {
  name: string
  category: string
  units: string
  revenue: string
}

type PeriodData = {
  compare: string
  revenue: Metric
  orders: Metric
  basket: Metric
  returns: Metric
  products: Product[]
}

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
]

const PERIODS: Record<Period, PeriodData> = {
  today: {
    compare: "vs. same day last week",
    revenue: { value: "$4,286", change: "+6.2%", up: true, good: true },
    orders: { value: "142", change: "+4.1%", up: true, good: true },
    basket: { value: "$30.18", change: "+2.0%", up: true, good: true },
    returns: { value: "5", change: "+2", up: true, good: false },
    products: [
      { name: "Free-range eggs, 12 pack", category: "Dairy", units: "92", revenue: "$789.36" },
      { name: "Sourdough loaf, 800 g", category: "Bakery", units: "74", revenue: "$481.00" },
      { name: "Organic whole milk, 1 L", category: "Dairy", units: "186", revenue: "$409.20" },
      { name: "Bananas, 1 kg", category: "Produce", units: "128", revenue: "$243.20" },
      { name: "Oat flapjack box", category: "Snacks", units: "41", revenue: "$164.00" },
    ],
  },
  week: {
    compare: "vs. previous 7 days",
    revenue: { value: "$28,914", change: "+3.8%", up: true, good: true },
    orders: { value: "981", change: "+1.9%", up: true, good: true },
    basket: { value: "$29.47", change: "+1.8%", up: true, good: true },
    returns: { value: "31", change: "-4", up: false, good: true },
    products: [
      { name: "Free-range eggs, 12 pack", category: "Dairy", units: "460", revenue: "$3,946.80" },
      { name: "Sourdough loaf, 800 g", category: "Bakery", units: "400", revenue: "$2,600.00" },
      { name: "Organic whole milk, 1 L", category: "Dairy", units: "930", revenue: "$2,046.00" },
      { name: "Bananas, 1 kg", category: "Produce", units: "640", revenue: "$1,216.00" },
      { name: "Oat flapjack box", category: "Snacks", units: "205", revenue: "$820.00" },
    ],
  },
  month: {
    compare: "vs. previous 30 days",
    revenue: { value: "$121,376", change: "+5.4%", up: true, good: true },
    orders: { value: "4,126", change: "+3.2%", up: true, good: true },
    basket: { value: "$29.42", change: "+2.1%", up: true, good: true },
    returns: { value: "128", change: "+9", up: true, good: false },
    products: [
      { name: "Free-range eggs, 12 pack", category: "Dairy", units: "1,980", revenue: "$16,988.40" },
      { name: "Sourdough loaf, 800 g", category: "Bakery", units: "1,640", revenue: "$10,660.00" },
      { name: "Organic whole milk, 1 L", category: "Dairy", units: "3,980", revenue: "$8,756.00" },
      { name: "Bananas, 1 kg", category: "Produce", units: "2,610", revenue: "$4,959.00" },
      { name: "Oat flapjack box", category: "Snacks", units: "820", revenue: "$3,280.00" },
    ],
  },
}

function PeriodView({ data }: { data: PeriodData }) {
  const metrics = [
    { label: "Revenue", icon: Receipt, metric: data.revenue },
    { label: "Orders", icon: ShoppingCart, metric: data.orders },
    { label: "Average basket", icon: ShoppingBag, metric: data.basket },
    { label: "Returns", icon: RotateCcw, metric: data.returns },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, icon: Icon, metric }) => {
          const Trend = metric.up ? TrendingUp : TrendingDown
          return (
            <Card key={label}>
              <CardHeader>
                <CardDescription>{label}</CardDescription>
                <CardAction>
                  <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                </CardAction>
                <CardTitle className="text-2xl tabular-nums">{metric.value}</CardTitle>
              </CardHeader>
              <CardContent>
                <p
                  className={
                    "flex flex-wrap items-center gap-1 text-sm " +
                    (metric.good ? "text-success" : "text-destructive")
                  }
                >
                  <Trend className="size-4" aria-hidden="true" />
                  <span className="font-medium">{metric.change}</span>
                  <span className="text-muted-foreground">{data.compare}</span>
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 5 products</CardTitle>
          <CardDescription>Ranked by revenue</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Units</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.products.map((product) => (
                <TableRow key={product.name}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.category}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.units}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.revenue}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default function FernhillSalesDashboard() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold">Fernhill Market</h1>
            <p className="text-sm text-muted-foreground">Sales dashboard for store 01</p>
          </div>
          <Badge variant="warning">
            <CircleAlert aria-hidden="true" />
            Example data
          </Badge>
        </header>

        <Tabs defaultValue="today">
          <TabsList>
            {PERIOD_OPTIONS.map((option) => (
              <TabsTrigger key={option.value} value={option.value}>
                {option.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {PERIOD_OPTIONS.map((option) => (
            <TabsContent key={option.value} value={option.value} className="mt-6">
              <PeriodView data={PERIODS[option.value]} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </main>
  )
}
