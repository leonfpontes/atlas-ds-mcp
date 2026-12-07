import { ArrowDownRight, ArrowUpRight, CircleAlert } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Trend = "up" | "down"

type SummaryStat = {
  label: string
  value: string
  change: string
  trend: Trend
}

type TopProduct = {
  name: string
  sku: string
  unitsSold: number
  revenue: string
  share: string
}

type PeriodKey = "today" | "week" | "month"

type PeriodData = {
  label: string
  stats: SummaryStat[]
  products: TopProduct[]
}

const PERIODS: Record<PeriodKey, PeriodData> = {
  today: {
    label: "Today",
    stats: [
      {
        label: "Revenue today",
        value: "$4,382.50",
        change: "+12.4% vs. same day last week",
        trend: "up",
      },
      {
        label: "Orders",
        value: "218",
        change: "+9 vs. same day last week",
        trend: "up",
      },
      {
        label: "Average basket",
        value: "$20.10",
        change: "−0.8% vs. same day last week",
        trend: "down",
      },
      {
        label: "Returns",
        value: "6",
        change: "+2 vs. same day last week",
        trend: "up",
      },
    ],
    products: [
      { name: "Free-range eggs, 12 pack", sku: "FM-1042", unitsSold: 96, revenue: "$524.80", share: "12.0%" },
      { name: "Sourdough loaf, large", sku: "FM-2210", unitsSold: 71, revenue: "$426.00", share: "9.7%" },
      { name: "Oat milk, 1 L", sku: "FM-3305", unitsSold: 64, revenue: "$256.00", share: "5.8%" },
      { name: "Organic bananas, 1 kg", sku: "FM-0874", unitsSold: 58, revenue: "$139.20", share: "3.2%" },
      { name: "Cold-pressed apple juice", sku: "FM-4418", unitsSold: 41, revenue: "$205.00", share: "4.7%" },
    ],
  },
  week: {
    label: "This week",
    stats: [
      {
        label: "Revenue this week",
        value: "$27,915.00",
        change: "+6.1% vs. last week",
        trend: "up",
      },
      {
        label: "Orders",
        value: "1,406",
        change: "+3.7% vs. last week",
        trend: "up",
      },
      {
        label: "Average basket",
        value: "$19.86",
        change: "+2.3% vs. last week",
        trend: "up",
      },
      {
        label: "Returns",
        value: "38",
        change: "−5 vs. last week",
        trend: "down",
      },
    ],
    products: [
      { name: "Free-range eggs, 12 pack", sku: "FM-1042", unitsSold: 612, revenue: "$3,342.00", share: "12.0%" },
      { name: "Sourdough loaf, large", sku: "FM-2210", unitsSold: 448, revenue: "$2,688.00", share: "9.6%" },
      { name: "Oat milk, 1 L", sku: "FM-3305", unitsSold: 405, revenue: "$1,620.00", share: "5.8%" },
      { name: "Cold-pressed apple juice", sku: "FM-4418", unitsSold: 263, revenue: "$1,315.00", share: "4.7%" },
      { name: "Organic bananas, 1 kg", sku: "FM-0874", unitsSold: 371, revenue: "$890.40", share: "3.2%" },
    ],
  },
  month: {
    label: "This month",
    stats: [
      {
        label: "Revenue this month",
        value: "$118,640.75",
        change: "+4.2% vs. last month",
        trend: "up",
      },
      {
        label: "Orders",
        value: "5,937",
        change: "+1.9% vs. last month",
        trend: "up",
      },
      {
        label: "Average basket",
        value: "$19.98",
        change: "+2.2% vs. last month",
        trend: "up",
      },
      {
        label: "Returns",
        value: "152",
        change: "+11 vs. last month",
        trend: "up",
      },
    ],
    products: [
      { name: "Free-range eggs, 12 pack", sku: "FM-1042", unitsSold: 2534, revenue: "$13,837.00", share: "11.7%" },
      { name: "Sourdough loaf, large", sku: "FM-2210", unitsSold: 1890, revenue: "$11,340.00", share: "9.6%" },
      { name: "Oat milk, 1 L", sku: "FM-3305", unitsSold: 1702, revenue: "$6,808.00", share: "5.7%" },
      { name: "Organic bananas, 1 kg", sku: "FM-0874", unitsSold: 1566, revenue: "$3,758.40", share: "3.2%" },
      { name: "Cold-pressed apple juice", sku: "FM-4418", unitsSold: 1108, revenue: "$5,540.00", share: "4.7%" },
    ],
  },
}

const PERIOD_ORDER: PeriodKey[] = ["today", "week", "month"]

function StatCard({ stat }: { stat: SummaryStat }) {
  const TrendIcon = stat.trend === "up" ? ArrowUpRight : ArrowDownRight

  return (
    <Card>
      <CardHeader>
        <CardDescription>{stat.label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">
          {stat.value}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <TrendIcon className="size-4 shrink-0" aria-hidden="true" />
          <span>{stat.change}</span>
        </p>
      </CardContent>
    </Card>
  )
}

function PeriodView({ data }: { data: PeriodData }) {
  return (
    <div className="mt-4 space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 5 products</CardTitle>
          <CardDescription>Ranked by revenue, {data.label.toLowerCase()}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="text-right">Units sold</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.products.map((product) => (
                <TableRow key={product.sku}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {product.unitsSold.toLocaleString("en-US")}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{product.revenue}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.share}</TableCell>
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
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Fernhill Market</h1>
            <p className="text-sm text-muted-foreground">Sales dashboard</p>
          </div>
          <Badge variant="warning">
            <CircleAlert aria-hidden="true" />
            Example data
          </Badge>
        </header>

        <Tabs defaultValue="today">
          <TabsList>
            {PERIOD_ORDER.map((key) => (
              <TabsTrigger key={key} value={key}>
                {PERIODS[key].label}
              </TabsTrigger>
            ))}
          </TabsList>

          {PERIOD_ORDER.map((key) => (
            <TabsContent key={key} value={key}>
              <PeriodView data={PERIODS[key]} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </main>
  )
}
