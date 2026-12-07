import { useState } from "react"
import {
  CircleDollarSign,
  Download,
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

type PeriodKey = "today" | "week" | "month"

type Product = {
  id: string
  name: string
  category: string
  units: number
  revenue: number
}

type PeriodData = {
  label: string
  description: string
  revenue: number
  revenueChange: number
  orders: number
  ordersChange: number
  basketChange: number
  returns: number
  returnsChange: number
  topProducts: Product[]
}

const PERIODS: Record<PeriodKey, PeriodData> = {
  today: {
    label: "Today",
    description: "Since opening at 07:00",
    revenue: 12840.5,
    revenueChange: 8.2,
    orders: 318,
    ordersChange: 5.4,
    basketChange: 2.6,
    returns: 7,
    returnsChange: -12.5,
    topProducts: [
      { id: "p1", name: "Sourdough loaf, 800g", category: "Bakery", units: 96, revenue: 672.0 },
      { id: "p2", name: "Free-range eggs, 12 pack", category: "Dairy & eggs", units: 88, revenue: 880.0 },
      { id: "p3", name: "Oat milk, 1 L", category: "Dairy alternatives", units: 141, revenue: 563.59 },
      { id: "p4", name: "Cold brew coffee, 330 ml", category: "Drinks", units: 124, revenue: 546.76 },
      { id: "p5", name: "Organic bananas, 1 kg", category: "Produce", units: 210, revenue: 441.0 },
    ],
  },
  week: {
    label: "This week",
    description: "Monday to today",
    revenue: 81260.75,
    revenueChange: 4.1,
    orders: 2104,
    ordersChange: 3.0,
    basketChange: 1.0,
    returns: 39,
    returnsChange: 6.8,
    topProducts: [
      { id: "p1", name: "Free-range eggs, 12 pack", category: "Dairy & eggs", units: 702, revenue: 7020.0 },
      { id: "p2", name: "Sourdough loaf, 800g", category: "Bakery", units: 611, revenue: 4277.0 },
      { id: "p3", name: "Oat milk, 1 L", category: "Dairy alternatives", units: 968, revenue: 3870.32 },
      { id: "p4", name: "Organic bananas, 1 kg", category: "Produce", units: 1347, revenue: 2829.0 },
      { id: "p5", name: "Cold brew coffee, 330 ml", category: "Drinks", units: 760, revenue: 3343.2 },
    ],
  },
  month: {
    label: "This month",
    description: "1st of the month to today",
    revenue: 342118.4,
    revenueChange: -1.7,
    orders: 8977,
    ordersChange: -0.9,
    basketChange: -0.8,
    returns: 171,
    returnsChange: 2.3,
    topProducts: [
      { id: "p1", name: "Free-range eggs, 12 pack", category: "Dairy & eggs", units: 2930, revenue: 29300.0 },
      { id: "p2", name: "Oat milk, 1 L", category: "Dairy alternatives", units: 4015, revenue: 16060.6 },
      { id: "p3", name: "Sourdough loaf, 800g", category: "Bakery", units: 2488, revenue: 17416.0 },
      { id: "p4", name: "Cold brew coffee, 330 ml", category: "Drinks", units: 3102, revenue: 13644.98 },
      { id: "p5", name: "Organic bananas, 1 kg", category: "Produce", units: 5410, revenue: 11361.0 },
    ],
  },
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

const integer = new Intl.NumberFormat("en-US")

function formatSigned(value: number) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`
}

function ChangeBadge({
  value,
  positiveIsGood,
}: {
  value: number
  positiveIsGood: boolean
}) {
  const up = value >= 0
  const good = up === positiveIsGood
  const Icon = up ? TrendingUp : TrendingDown

  return (
    <Badge
      variant="outline"
      className={
        good
          ? "gap-1 border-emerald-200 bg-emerald-50 text-emerald-700"
          : "gap-1 border-rose-200 bg-rose-50 text-rose-700"
      }
    >
      <Icon className="size-3" aria-hidden="true" />
      {formatSigned(value)}
    </Badge>
  )
}

function SummaryCard({
  title,
  value,
  hint,
  change,
  positiveIsGood = true,
  icon: Icon,
}: {
  title: string
  value: string
  hint: string
  change: number
  positiveIsGood?: boolean
  icon: LucideIcon
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="space-y-1">
          <CardDescription>{title}</CardDescription>
          <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
        </div>
        <div className="rounded-md bg-muted p-2 text-muted-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </div>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-2 text-sm">
        <ChangeBadge value={change} positiveIsGood={positiveIsGood} />
        <span className="text-muted-foreground">{hint}</span>
      </CardContent>
    </Card>
  )
}

function PeriodView({ data }: { data: PeriodData }) {
  const basket = data.orders > 0 ? data.revenue / data.orders : 0
  const returnRate = data.orders > 0 ? (data.returns / data.orders) * 100 : 0

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Revenue"
          value={currency.format(data.revenue)}
          hint="vs previous period"
          change={data.revenueChange}
          icon={CircleDollarSign}
        />
        <SummaryCard
          title="Orders"
          value={integer.format(data.orders)}
          hint="vs previous period"
          change={data.ordersChange}
          icon={ShoppingBag}
        />
        <SummaryCard
          title="Average basket"
          value={currency.format(basket)}
          hint="vs previous period"
          change={data.basketChange}
          icon={Receipt}
        />
        <SummaryCard
          title="Returns"
          value={integer.format(data.returns)}
          hint={`${returnRate.toFixed(1)}% of orders`}
          change={data.returnsChange}
          positiveIsGood={false}
          icon={RotateCcw}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 5 products</CardTitle>
          <CardDescription>Ranked by revenue, {data.description.toLowerCase()}</CardDescription>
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
              {data.topProducts.map((product, index) => {
                const share = (product.revenue / data.revenue) * 100
                return (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium text-muted-foreground">
                      {index + 1}
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{product.category}</Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {integer.format(product.units)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currency.format(product.revenue)}
                    </TableCell>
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
    </div>
  )
}

export default function FernhillSalesDashboard() {
  const [period, setPeriod] = useState<PeriodKey>("today")
  const current = PERIODS[period]

  const handleExport = () => {
    toast.success(`${current.label} sales report exported`, {
      description: `${integer.format(current.orders)} orders, ${currency.format(current.revenue)} revenue`,
    })
  }

  return (
    <main className="min-h-screen bg-background p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Fernhill Market</p>
            <h1 className="text-3xl font-semibold tracking-tight">Sales dashboard</h1>
          </div>
          <Button variant="outline" onClick={handleExport}>
            <Download className="size-4" aria-hidden="true" />
            Export report
          </Button>
        </header>

        <Tabs
          value={period}
          onValueChange={(value) => setPeriod(value as PeriodKey)}
          className="space-y-6"
        >
          <TabsList>
            {(Object.keys(PERIODS) as PeriodKey[]).map((key) => (
              <TabsTrigger key={key} value={key}>
                {PERIODS[key].label}
              </TabsTrigger>
            ))}
          </TabsList>

          {(Object.keys(PERIODS) as PeriodKey[]).map((key) => (
            <TabsContent key={key} value={key}>
              <PeriodView data={PERIODS[key]} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </main>
  )
}
