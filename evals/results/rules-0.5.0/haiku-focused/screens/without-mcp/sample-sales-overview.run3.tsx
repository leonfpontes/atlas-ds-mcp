import { ArrowDownRight, ArrowUpRight, DollarSign, Info, Percent, ShoppingCart, Users } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type Trend = "up" | "down"

type KpiCard = {
  id: string
  label: string
  value: string
  change: string
  trend: Trend
  comparison: string
  icon: LucideIcon
}

const STORE_NAME = "Fernhill Market"

const SAMPLE_PERIOD = "Last 30 days"

const KPI_CARDS: KpiCard[] = [
  {
    id: "revenue",
    label: "Total revenue",
    value: "$48,260",
    change: "12.4%",
    trend: "up",
    comparison: "vs. previous 30 days",
    icon: DollarSign,
  },
  {
    id: "orders",
    label: "Orders",
    value: "1,342",
    change: "8.1%",
    trend: "up",
    comparison: "vs. previous 30 days",
    icon: ShoppingCart,
  },
  {
    id: "customers",
    label: "Active customers",
    value: "786",
    change: "3.7%",
    trend: "down",
    comparison: "vs. previous 30 days",
    icon: Users,
  },
  {
    id: "conversion",
    label: "Conversion rate",
    value: "2.9%",
    change: "0.3 pts",
    trend: "up",
    comparison: "vs. previous 30 days",
    icon: Percent,
  },
]

function KpiCardItem({ card }: { card: KpiCard }) {
  const Icon = card.icon
  const isUp = card.trend === "up"
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight

  return (
    <Card className="gap-4 py-5">
      <CardHeader className="flex flex-row items-center justify-between px-6">
        <CardDescription className="text-sm font-medium text-muted-foreground">
          {card.label}
        </CardDescription>
        <span className="flex size-9 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </CardHeader>
      <CardContent className="space-y-2 px-6">
        <CardTitle className="text-3xl font-semibold tabular-nums">{card.value}</CardTitle>
        <div className="flex items-center gap-2 text-sm">
          <span
            className={
              isUp
                ? "inline-flex items-center gap-0.5 font-medium text-emerald-600 dark:text-emerald-400"
                : "inline-flex items-center gap-0.5 font-medium text-red-600 dark:text-red-400"
            }
          >
            <TrendIcon className="size-4" aria-hidden="true" />
            {card.change}
          </span>
          <span className="text-muted-foreground">{card.comparison}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default function SalesOverviewPage() {
  return (
    <main className="min-h-screen bg-background p-6 md:p-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{STORE_NAME} / Admin</p>
            <h1 className="text-2xl font-semibold tracking-tight">Sales overview</h1>
            <p className="text-sm text-muted-foreground">{SAMPLE_PERIOD}</p>
          </div>
          <Badge variant="outline" className="w-fit gap-1.5 border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300">
            <Info className="size-3.5" aria-hidden="true" />
            Sample data
          </Badge>
        </header>

        <div
          role="note"
          className="flex items-start gap-3 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            The figures below are placeholder sample values for layout and review. They are not
            real sales data and will be replaced once {STORE_NAME} is connected to its store
            data.
          </p>
        </div>

        <section aria-label="Key performance indicators" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KPI_CARDS.map((card) => (
            <KpiCardItem key={card.id} card={card} />
          ))}
        </section>
      </div>
    </main>
  )
}
