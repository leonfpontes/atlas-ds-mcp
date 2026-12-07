import { useState, type ReactNode } from "react"
import { Receipt, RefreshCw, RotateCcw, ShoppingCart, Wallet } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Period = "today" | "week" | "month"

type Summary = {
  revenue: string
  orders: string
  averageBasket: string
  returns: string
  revenueChange: string
  ordersChange: string
  basketChange: string
  returnsChange: string
}

type TopProduct = {
  rank: number
  name: string
  sku: string
  units: number
  revenue: string
  share: number
}

const PERIOD_LABELS: Record<Period, string> = {
  today: "Today",
  week: "This week",
  month: "This month",
}

const SUMMARY_BY_PERIOD: Record<Period, Summary> = {
  today: {
    revenue: "$4,862.40",
    orders: "318",
    averageBasket: "$15.29",
    returns: "7",
    revenueChange: "+6.2% vs last Friday",
    ordersChange: "+4.1% vs last Friday",
    basketChange: "+2.0% vs last Friday",
    returnsChange: "2.2% of orders",
  },
  week: {
    revenue: "$28,140.75",
    orders: "1,926",
    averageBasket: "$14.61",
    returns: "41",
    revenueChange: "+3.8% vs last week",
    ordersChange: "+2.5% vs last week",
    basketChange: "+1.2% vs last week",
    returnsChange: "2.1% of orders",
  },
  month: {
    revenue: "$112,905.10",
    orders: "7,684",
    averageBasket: "$14.69",
    returns: "163",
    revenueChange: "+8.9% vs last month",
    ordersChange: "+6.7% vs last month",
    basketChange: "+2.1% vs last month",
    returnsChange: "2.1% of orders",
  },
}

const TOP_PRODUCTS_BY_PERIOD: Record<Period, TopProduct[]> = {
  today: [
    { rank: 1, name: "Oat milk 1 L", sku: "DRY-1042", units: 96, revenue: "$300.48", share: 24 },
    { rank: 2, name: "Sourdough loaf", sku: "BKR-0311", units: 71, revenue: "$427.29", share: 18 },
    { rank: 3, name: "Free-range eggs x12", sku: "DAI-0207", units: 64, revenue: "$512.00", share: 16 },
    { rank: 4, name: "Bananas, per kg", sku: "PRD-0055", units: 58, revenue: "$139.20", share: 14 },
    { rank: 5, name: "Cold brew coffee 330 ml", sku: "BEV-0920", units: 41, revenue: "$205.00", share: 10 },
  ],
  week: [
    { rank: 1, name: "Oat milk 1 L", sku: "DRY-1042", units: 612, revenue: "$1,914.36", share: 22 },
    { rank: 2, name: "Free-range eggs x12", sku: "DAI-0207", units: 448, revenue: "$3,584.00", share: 17 },
    { rank: 3, name: "Sourdough loaf", sku: "BKR-0311", units: 433, revenue: "$2,605.33", share: 16 },
    { rank: 4, name: "Bananas, per kg", sku: "PRD-0055", units: 389, revenue: "$933.60", share: 13 },
    { rank: 5, name: "Cold brew coffee 330 ml", sku: "BEV-0920", units: 277, revenue: "$1,385.00", share: 9 },
  ],
  month: [
    { rank: 1, name: "Oat milk 1 L", sku: "DRY-1042", units: 2510, revenue: "$7,851.30", share: 21 },
    { rank: 2, name: "Free-range eggs x12", sku: "DAI-0207", units: 1893, revenue: "$15,144.00", share: 16 },
    { rank: 3, name: "Sourdough loaf", sku: "BKR-0311", units: 1724, revenue: "$10,374.48", share: 15 },
    { rank: 4, name: "Bananas, per kg", sku: "PRD-0055", units: 1602, revenue: "$3,844.80", share: 13 },
    { rank: 5, name: "Cold brew coffee 330 ml", sku: "BEV-0920", units: 1187, revenue: "$5,935.00", share: 10 },
  ],
}

type SummaryCardProps = {
  title: string
  description: string
  value: string
  change: string
  icon: ReactNode
}

function SummaryCard({ title, description, value, change, icon }: SummaryCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <span className="text-muted-foreground" aria-hidden="true">
            {icon}
          </span>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold tabular-nums text-card-foreground">{value}</p>
        <p className="mt-1 text-sm text-muted-foreground">{change}</p>
      </CardContent>
    </Card>
  )
}

function PeriodContent({ period }: { period: Period }) {
  const summary = SUMMARY_BY_PERIOD[period]
  const products = TOP_PRODUCTS_BY_PERIOD[period]
  const label = PERIOD_LABELS[period]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Revenue"
          description={label}
          value={summary.revenue}
          change={summary.revenueChange}
          icon={<Wallet className="size-5" />}
        />
        <SummaryCard
          title="Orders"
          description={label}
          value={summary.orders}
          change={summary.ordersChange}
          icon={<ShoppingCart className="size-5" />}
        />
        <SummaryCard
          title="Average basket"
          description={label}
          value={summary.averageBasket}
          change={summary.basketChange}
          icon={<Receipt className="size-5" />}
        />
        <SummaryCard
          title="Returns"
          description={label}
          value={summary.returns}
          change={summary.returnsChange}
          icon={<RotateCcw className="size-5" />}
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
                <TableHead className="w-12">#</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="text-right">Units</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.sku}>
                  <TableCell className="tabular-nums">{product.rank}</TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.units.toLocaleString("en-US")}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.revenue}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.share}%</TableCell>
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

  const handleRefresh = () => {
    toast.success("Sales figures refreshed", {
      description: `Showing ${PERIOD_LABELS[period].toLowerCase()} as of now.`,
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">Sales dashboard</p>
        </div>
        <Button variant="outline" onClick={handleRefresh}>
          <RefreshCw className="size-4" />
          Refresh figures
        </Button>
      </header>

      <Tabs value={period} onValueChange={(value) => setPeriod(value as Period)}>
        <TabsList>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="week">This week</TabsTrigger>
          <TabsTrigger value="month">This month</TabsTrigger>
        </TabsList>
        <TabsContent value="today">
          <PeriodContent period="today" />
        </TabsContent>
        <TabsContent value="week">
          <PeriodContent period="week" />
        </TabsContent>
        <TabsContent value="month">
          <PeriodContent period="month" />
        </TabsContent>
      </Tabs>
    </main>
  )
}
