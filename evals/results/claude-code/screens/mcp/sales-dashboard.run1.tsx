import {
  Banknote,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  ShoppingBasket,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

type Period = "today" | "week" | "month"

type PeriodFigures = {
  revenue: number
  orders: number
  returns: number
  revenueChange: number
  ordersChange: number
  basketChange: number
  returnsChange: number
}

type Product = {
  name: string
  units: number
  revenue: number
}

const PERIOD_TABS: { value: Period; label: string; comparison: string }[] = [
  { value: "today", label: "Today", comparison: "vs yesterday" },
  { value: "week", label: "This week", comparison: "vs last week" },
  { value: "month", label: "This month", comparison: "vs last month" },
]

// Example data. Replace with figures from the till and order system.
const FIGURES: Record<Period, PeriodFigures> = {
  today: {
    revenue: 4286.5,
    orders: 137,
    returns: 4,
    revenueChange: 6.2,
    ordersChange: 4.1,
    basketChange: 2.0,
    returnsChange: -20.0,
  },
  week: {
    revenue: 23940.75,
    orders: 812,
    returns: 31,
    revenueChange: 3.8,
    ordersChange: 2.4,
    basketChange: 1.3,
    returnsChange: 12.5,
  },
  month: {
    revenue: 98412.2,
    orders: 3368,
    returns: 124,
    revenueChange: -1.9,
    ordersChange: -0.6,
    basketChange: -1.3,
    returnsChange: 8.1,
  },
}

// Example data. Each list is already sorted by revenue, highest first.
const TOP_PRODUCTS: Record<Period, Product[]> = {
  today: [
    { name: "Sourdough loaf", units: 38, revenue: 228.0 },
    { name: "Dark roast coffee 250 g", units: 17, revenue: 187.0 },
    { name: "Free-range eggs, 12 pack", units: 29, revenue: 116.0 },
    { name: "Oat milk 1 L", units: 34, revenue: 74.8 },
    { name: "Bananas 1 kg", units: 41, revenue: 49.2 },
  ],
  week: [
    { name: "Sourdough loaf", units: 262, revenue: 1572.0 },
    { name: "Dark roast coffee 250 g", units: 118, revenue: 1298.0 },
    { name: "Free-range eggs, 12 pack", units: 201, revenue: 804.0 },
    { name: "Oat milk 1 L", units: 233, revenue: 512.6 },
    { name: "Mature cheddar 400 g", units: 96, revenue: 369.6 },
  ],
  month: [
    { name: "Sourdough loaf", units: 1140, revenue: 6840.0 },
    { name: "Dark roast coffee 250 g", units: 512, revenue: 5632.0 },
    { name: "Free-range eggs, 12 pack", units: 877, revenue: 3508.0 },
    { name: "Oat milk 1 L", units: 990, revenue: 2178.0 },
    { name: "Mature cheddar 400 g", units: 412, revenue: 1586.2 },
  ],
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const integer = new Intl.NumberFormat("en-US")

function formatChange(value: number) {
  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toFixed(1)}%`
}

type ChangeLineProps = {
  value: number
  good: boolean
  comparison: string
}

function ChangeLine({ value, good, comparison }: ChangeLineProps) {
  const Icon = value >= 0 ? TrendingUp : TrendingDown
  return (
    <p
      className={`flex flex-wrap items-center gap-1 text-sm ${
        good ? "text-success" : "text-destructive"
      }`}
    >
      <Icon aria-hidden="true" className="size-4" />
      <span className="font-medium tabular-nums">{formatChange(value)}</span>
      <span className="text-muted-foreground">{comparison}</span>
    </p>
  )
}

type KpiCardProps = {
  label: string
  value: string
  icon: LucideIcon
  change: number
  good: boolean
  comparison: string
}

function KpiCard({ label, value, icon: Icon, change, good, comparison }: KpiCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardDescription>{label}</CardDescription>
          <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-3xl font-semibold tabular-nums">{value}</p>
        <ChangeLine value={change} good={good} comparison={comparison} />
      </CardContent>
    </Card>
  )
}

function PeriodPanel({ period, comparison }: { period: Period; comparison: string }) {
  const figures = FIGURES[period]
  const averageBasket = figures.orders > 0 ? figures.revenue / figures.orders : 0
  const products = TOP_PRODUCTS[period]

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Revenue"
          value={currency.format(figures.revenue)}
          icon={Banknote}
          change={figures.revenueChange}
          good={figures.revenueChange >= 0}
          comparison={comparison}
        />
        <KpiCard
          label="Orders"
          value={integer.format(figures.orders)}
          icon={ReceiptText}
          change={figures.ordersChange}
          good={figures.ordersChange >= 0}
          comparison={comparison}
        />
        <KpiCard
          label="Average basket"
          value={currency.format(averageBasket)}
          icon={ShoppingBasket}
          change={figures.basketChange}
          good={figures.basketChange >= 0}
          comparison={comparison}
        />
        <KpiCard
          label="Returns"
          value={integer.format(figures.returns)}
          icon={RotateCcw}
          change={figures.returnsChange}
          good={figures.returnsChange <= 0}
          comparison={comparison}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 5 products</CardTitle>
          <CardDescription>Ranked by revenue for this period</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Units sold</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.name}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {integer.format(product.units)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {currency.format(product.revenue)}
                  </TableCell>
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
    <main className="mx-auto w-full max-w-6xl space-y-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">Sales dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market. All figures in USD.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="warning">
            <TriangleAlert aria-hidden="true" />
            Example data
          </Badge>
          <Button
            variant="outline"
            onClick={() =>
              toast.info("Live figures are not connected yet. Showing example data.")
            }
          >
            <RefreshCw aria-hidden="true" />
            Refresh figures
          </Button>
        </div>
      </header>

      <Tabs defaultValue="today">
        <TabsList>
          {PERIOD_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {PERIOD_TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-6">
            <PeriodPanel period={tab.value} comparison={tab.comparison} />
          </TabsContent>
        ))}
      </Tabs>
    </main>
  )
}
