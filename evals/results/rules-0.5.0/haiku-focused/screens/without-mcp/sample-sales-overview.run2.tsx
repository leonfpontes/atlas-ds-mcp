import type { LucideIcon } from "lucide-react"
import { DollarSign, Receipt, ShoppingCart, TrendingDown, TrendingUp, Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type Kpi = {
  id: string
  label: string
  description: string
  value: number
  format: "currency" | "number"
  change: number
  icon: LucideIcon
}

const PERIOD_LABEL = "Last 30 days"

const SAMPLE_KPIS: Kpi[] = [
  {
    id: "revenue",
    label: "Total sales",
    description: "Gross sales across all channels",
    value: 48250,
    format: "currency",
    change: 12.4,
    icon: DollarSign,
  },
  {
    id: "orders",
    label: "Orders",
    description: "Completed and paid orders",
    value: 1316,
    format: "number",
    change: 8.1,
    icon: ShoppingCart,
  },
  {
    id: "aov",
    label: "Average order value",
    description: "Total sales divided by orders",
    value: 36.67,
    format: "currency",
    change: -2.3,
    icon: Receipt,
  },
  {
    id: "customers",
    label: "Active customers",
    description: "Customers who placed at least one order",
    value: 874,
    format: "number",
    change: 5.6,
    icon: Users,
  },
]

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

const numberFormatter = new Intl.NumberFormat("en-US")

function formatValue(kpi: Kpi): string {
  return kpi.format === "currency"
    ? currencyFormatter.format(kpi.value)
    : numberFormatter.format(kpi.value)
}

function formatChange(change: number): string {
  const sign = change > 0 ? "+" : ""
  return `${sign}${change.toFixed(1)}%`
}

function KpiCard({ kpi }: { kpi: Kpi }) {
  const Icon = kpi.icon
  const isPositive = kpi.change >= 0
  const TrendIcon = isPositive ? TrendingUp : TrendingDown

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardDescription>{kpi.label}</CardDescription>
          <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
        </div>
        <CardTitle className="text-2xl font-semibold tabular-nums">
          {formatValue(kpi)}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm">
          <span
            className={
              isPositive
                ? "inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400"
                : "inline-flex items-center gap-1 font-medium text-red-600 dark:text-red-400"
            }
          >
            <TrendIcon className="size-3.5" aria-hidden="true" />
            {formatChange(kpi.change)}
          </span>
          <span className="text-muted-foreground">vs. previous period</span>
        </div>
        <p className="text-xs text-muted-foreground">{kpi.description}</p>
      </CardContent>
    </Card>
  )
}

export default function SalesOverview() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Sales overview</h1>
          <Badge variant="outline">Sample data</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Fernhill Market · {PERIOD_LABEL}. These figures are placeholder values shown
          until the store is connected to live data.
        </p>
      </header>

      <section
        aria-label="Key performance indicators"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {SAMPLE_KPIS.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} />
        ))}
      </section>
    </main>
  )
}
