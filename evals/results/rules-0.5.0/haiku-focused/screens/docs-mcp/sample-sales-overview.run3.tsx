import { TriangleAlert, TrendingDown, TrendingUp } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type Kpi = {
  id: string
  label: string
  value: string
  change: string
  trend: "up" | "down"
  comparison: string
}

const SAMPLE_PERIOD = "Last 30 days"

const KPIS: Kpi[] = [
  {
    id: "revenue",
    label: "Revenue",
    value: "$48,920",
    change: "+8.2%",
    trend: "up",
    comparison: "vs previous 30 days",
  },
  {
    id: "orders",
    label: "Orders",
    value: "1,284",
    change: "-3.1%",
    trend: "down",
    comparison: "vs previous 30 days",
  },
  {
    id: "average-order",
    label: "Average order value",
    value: "$38.10",
    change: "+2.4%",
    trend: "up",
    comparison: "vs previous 30 days",
  },
  {
    id: "customers",
    label: "Active customers",
    value: "846",
    change: "+5.6%",
    trend: "up",
    comparison: "vs previous 30 days",
  },
]

export default function SalesOverview() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">
            Sales overview
          </h1>
          <Badge variant="warning">
            <TriangleAlert />
            Example data
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Fernhill Market · {SAMPLE_PERIOD}
        </p>
      </header>

      <Alert variant="warning">
        <TriangleAlert />
        <AlertTitle>These numbers are sample data</AlertTitle>
        <AlertDescription>
          Fernhill Market is not connected to sales data yet. The figures below
          are placeholders and do not come from real orders.
        </AlertDescription>
      </Alert>

      <section
        aria-label="Key figures (sample data)"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {KPIS.map((kpi) => {
          const TrendIcon = kpi.trend === "up" ? TrendingUp : TrendingDown
          const trendClass =
            kpi.trend === "up" ? "text-success" : "text-destructive"

          return (
            <Card key={kpi.id}>
              <CardHeader>
                <CardDescription>{kpi.label}</CardDescription>
                <CardTitle className="text-3xl font-semibold tabular-nums text-card-foreground">
                  {kpi.value}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 text-sm">
                <p className={`flex items-center gap-1 font-medium tabular-nums ${trendClass}`}>
                  <TrendIcon aria-hidden="true" className="size-4" />
                  {kpi.change}
                </p>
                <p className="text-muted-foreground">{kpi.comparison}</p>
              </CardContent>
            </Card>
          )
        })}
      </section>
    </main>
  )
}
