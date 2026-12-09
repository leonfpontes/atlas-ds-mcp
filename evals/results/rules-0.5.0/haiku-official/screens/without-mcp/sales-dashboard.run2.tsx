import { useState } from "react"
import {
  DollarSign,
  RefreshCw,
  Receipt,
  RotateCcw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

type PeriodId = "today" | "week" | "month"

type PeriodSummary = {
  revenue: number
  orders: number
  returns: number
  returnsValue: number
  change: {
    revenue: number
    orders: number
    basket: number
    returns: number
  }
}

type Product = {
  id: string
  name: string
  category: string
  units: number
  revenue: number
}

type MetricCard = {
  key: string
  title: string
  value: string
  caption: string
  icon: LucideIcon
  change: number
  /** Whether an increase is good news (returns are the inverse). */
  goodWhenUp: boolean
}

const PERIODS: { id: PeriodId; label: string; description: string }[] = [
  { id: "today", label: "Today", description: "Since 00:00 today, compared with the same time yesterday" },
  { id: "week", label: "This week", description: "Monday to now, compared with the same days last week" },
  { id: "month", label: "This month", description: "Month to date, compared with the same days last month" },
]

const SUMMARY: Record<PeriodId, PeriodSummary> = {
  today: {
    revenue: 4820.5,
    orders: 137,
    returns: 4,
    returnsValue: 129.9,
    change: { revenue: 8.4, orders: 5.1, basket: 3.1, returns: -20 },
  },
  week: {
    revenue: 31745.2,
    orders: 912,
    returns: 21,
    returnsValue: 684.35,
    change: { revenue: 4.2, orders: 2.8, basket: 1.4, returns: 12.5 },
  },
  month: {
    revenue: 129880.75,
    orders: 3718,
    returns: 96,
    returnsValue: 2841.2,
    change: { revenue: -1.9, orders: -0.6, basket: -1.3, returns: 6.8 },
  },
}

const TOP_PRODUCTS: Record<PeriodId, Product[]> = {
  today: [
    { id: "p1", name: "Oat Milk 1L", category: "Dairy alternatives", units: 96, revenue: 288.0 },
    { id: "p2", name: "Sourdough Loaf", category: "Bakery", units: 61, revenue: 366.0 },
    { id: "p3", name: "Free-Range Eggs (12)", category: "Dairy & eggs", units: 58, revenue: 463.4 },
    { id: "p4", name: "Bananas (1kg)", category: "Produce", units: 74, revenue: 185.0 },
    { id: "p5", name: "Cold Brew Coffee 500ml", category: "Drinks", units: 41, revenue: 287.0 },
  ],
  week: [
    { id: "p1", name: "Oat Milk 1L", category: "Dairy alternatives", units: 611, revenue: 1833.0 },
    { id: "p2", name: "Free-Range Eggs (12)", category: "Dairy & eggs", units: 402, revenue: 3211.98 },
    { id: "p3", name: "Sourdough Loaf", category: "Bakery", units: 388, revenue: 2328.0 },
    { id: "p4", name: "Bananas (1kg)", category: "Produce", units: 455, revenue: 1137.5 },
    { id: "p5", name: "Olive Oil Extra Virgin 750ml", category: "Pantry", units: 139, revenue: 1668.61 },
  ],
  month: [
    { id: "p1", name: "Free-Range Eggs (12)", category: "Dairy & eggs", units: 1704, revenue: 13615.96 },
    { id: "p2", name: "Oat Milk 1L", category: "Dairy alternatives", units: 2468, revenue: 7404.0 },
    { id: "p3", name: "Sourdough Loaf", category: "Bakery", units: 1592, revenue: 9552.0 },
    { id: "p4", name: "Olive Oil Extra Virgin 750ml", category: "Pantry", units: 544, revenue: 6527.56 },
    { id: "p5", name: "Bananas (1kg)", category: "Produce", units: 1821, revenue: 4552.5 },
  ],
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const count = new Intl.NumberFormat("en-US")

function formatChange(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`
}

function StatCard({ card }: { card: MetricCard }) {
  const Icon = card.icon
  const isUp = card.change >= 0
  const isGood = card.goodWhenUp ? isUp : !isUp
  const Trend = isUp ? TrendingUp : TrendingDown

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-2xl font-semibold tabular-nums">{card.value}</p>
        <div className="flex items-center gap-2 text-xs">
          <Badge
            variant="outline"
            className={
              isGood
                ? "gap-1 border-emerald-600/30 text-emerald-700 dark:text-emerald-400"
                : "gap-1 border-red-600/30 text-red-700 dark:text-red-400"
            }
          >
            <Trend className="size-3" aria-hidden="true" />
            {formatChange(card.change)}
          </Badge>
          <span className="text-muted-foreground">{card.caption}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default function SalesDashboard() {
  const [period, setPeriod] = useState<PeriodId>("today")
  const [isRefreshing, setIsRefreshing] = useState(false)

  const activePeriod = PERIODS.find((p) => p.id === period) ?? PERIODS[0]
  const summary = SUMMARY[period]
  const products = TOP_PRODUCTS[period]
  const averageBasket = summary.orders > 0 ? summary.revenue / summary.orders : 0

  const cards: MetricCard[] = [
    {
      key: "revenue",
      title: "Revenue",
      value: currency.format(summary.revenue),
      caption: "vs previous period",
      icon: DollarSign,
      change: summary.change.revenue,
      goodWhenUp: true,
    },
    {
      key: "orders",
      title: "Orders",
      value: count.format(summary.orders),
      caption: "vs previous period",
      icon: ShoppingBag,
      change: summary.change.orders,
      goodWhenUp: true,
    },
    {
      key: "basket",
      title: "Average basket",
      value: currency.format(averageBasket),
      caption: "vs previous period",
      icon: Receipt,
      change: summary.change.basket,
      goodWhenUp: true,
    },
    {
      key: "returns",
      title: "Returns",
      value: count.format(summary.returns),
      caption: `${currency.format(summary.returnsValue)} refunded`,
      icon: RotateCcw,
      change: summary.change.returns,
      goodWhenUp: false,
    },
  ]

  const handleRefresh = () => {
    setIsRefreshing(true)
    window.setTimeout(() => {
      setIsRefreshing(false)
      toast.success(`${activePeriod.label} figures updated`)
    }, 800)
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">{activePeriod.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw className={isRefreshing ? "animate-spin" : ""} aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </header>

      <Tabs value={period} onValueChange={(value) => setPeriod(value as PeriodId)}>
        <TabsList>
          {PERIODS.map((p) => (
            <TabsTrigger key={p.id} value={p.id}>
              {p.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.key} card={card} />
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Top products</CardTitle>
          <CardDescription>Best sellers by revenue, {activePeriod.label.toLowerCase()}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Units</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product, index) => {
                const share = summary.revenue > 0 ? (product.revenue / summary.revenue) * 100 : 0
                return (
                  <TableRow key={product.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{index + 1}</TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{product.category}</Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{count.format(product.units)}</TableCell>
                    <TableCell className="text-right tabular-nums">{currency.format(product.revenue)}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">
                      {share.toFixed(1)}%
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
