import { ArrowDownRight, ArrowUpRight, TriangleAlert } from "lucide-react"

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
  value: string
  change: string
  direction: "up" | "down"
  tone: "good" | "bad"
  context: string
}

// Sample numbers only. Replace with store data when the store is connected.
const SAMPLE_KPIS: Kpi[] = [
  {
    id: "gross-sales",
    label: "Gross sales",
    value: "$48,250.00",
    change: "+12.4%",
    direction: "up",
    tone: "good",
    context: "vs. previous 30 days",
  },
  {
    id: "orders",
    label: "Orders",
    value: "1,126",
    change: "+4.1%",
    direction: "up",
    tone: "good",
    context: "vs. previous 30 days",
  },
  {
    id: "average-order-value",
    label: "Average order value",
    value: "$42.85",
    change: "−2.3%",
    direction: "down",
    tone: "bad",
    context: "vs. previous 30 days",
  },
  {
    id: "refund-rate",
    label: "Refund rate",
    value: "1.8%",
    change: "+0.4 pts",
    direction: "up",
    tone: "bad",
    context: "vs. previous 30 days",
  },
]

export default function SalesOverviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Sales overview</h1>
        <p className="text-sm text-muted-foreground">
          Fernhill Market · Last 30 days
        </p>
      </header>

      <Alert variant="warning">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>These numbers are sample data</AlertTitle>
        <AlertDescription>
          The store is not connected yet. None of these figures come from real
          sales.
        </AlertDescription>
      </Alert>

      <section
        aria-label="Key performance indicators"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {SAMPLE_KPIS.map((kpi) => {
          const toneClass = kpi.tone === "good" ? "text-success" : "text-destructive"
          const Arrow = kpi.direction === "up" ? ArrowUpRight : ArrowDownRight

          return (
            <Card key={kpi.id}>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {kpi.label}
                </CardTitle>
                <CardAction>
                  <Badge variant="warning">
                    <TriangleAlert aria-hidden="true" />
                    Example data
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="text-3xl font-semibold text-foreground tabular-nums">
                  {kpi.value}
                </p>
                <CardDescription className="flex flex-wrap items-center gap-1">
                  <span
                    className={`inline-flex items-center gap-1 font-medium tabular-nums ${toneClass}`}
                  >
                    <Arrow className="size-4" aria-hidden="true" />
                    {kpi.change}
                  </span>
                  <span>{kpi.context}</span>
                </CardDescription>
              </CardContent>
            </Card>
          )
        })}
      </section>
    </main>
  )
}
