import { TrendingDown, TrendingUp, TriangleAlert } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type Kpi = {
  id: string
  label: string
  description: string
  value: string
  change: string
  trend: "up" | "down"
  changeNote: string
}

const PERIOD_LABEL = "Last 30 days"

const SAMPLE_KPIS: Kpi[] = [
  {
    id: "gross-sales",
    label: "Gross sales",
    description: "Total paid orders, before refunds",
    value: "$48,260",
    change: "+8.4%",
    trend: "up",
    changeNote: "vs previous 30 days",
  },
  {
    id: "orders",
    label: "Orders",
    description: "Paid orders placed in store and online",
    value: "1,932",
    change: "+5.1%",
    trend: "up",
    changeNote: "vs previous 30 days",
  },
  {
    id: "average-order",
    label: "Average order value",
    description: "Gross sales divided by orders",
    value: "$24.98",
    change: "−2.3%",
    trend: "down",
    changeNote: "vs previous 30 days",
  },
  {
    id: "returning-customers",
    label: "Returning customers",
    description: "Share of buyers with an earlier order",
    value: "42%",
    change: "+1.8 pts",
    trend: "up",
    changeNote: "vs previous 30 days",
  },
]

export default function SalesOverviewScreen() {
  return (
    <main className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Sales overview</h1>
        <p className="text-sm text-muted-foreground">
          Fernhill Market · {PERIOD_LABEL}
        </p>
      </header>

      <Alert variant="warning">
        <TriangleAlert />
        <AlertTitle>Sample data</AlertTitle>
        <AlertDescription>
          These figures are placeholders for layout review. They are not Fernhill
          Market sales. Connect the store to replace them with live numbers.
        </AlertDescription>
      </Alert>

      <section
        aria-label="Key figures"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {SAMPLE_KPIS.map((kpi) => {
          const TrendIcon = kpi.trend === "up" ? TrendingUp : TrendingDown
          const trendClass = kpi.trend === "up" ? "text-success" : "text-destructive"
          const trendWord = kpi.trend === "up" ? "Up" : "Down"

          return (
            <Card key={kpi.id} className="gap-4">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {kpi.label}
                </CardTitle>
                <CardAction>
                  <Badge variant="warning">Sample data</Badge>
                </CardAction>
                <CardDescription>{kpi.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="text-3xl font-semibold tabular-nums text-foreground">
                  {kpi.value}
                </p>
                <p className={`flex items-center gap-1 text-sm ${trendClass}`}>
                  <TrendIcon aria-hidden="true" className="size-4" />
                  <span>
                    {trendWord} {kpi.change}
                  </span>
                  <span className="text-muted-foreground">{kpi.changeNote}</span>
                </p>
              </CardContent>
            </Card>
          )
        })}
      </section>
    </main>
  )
}
