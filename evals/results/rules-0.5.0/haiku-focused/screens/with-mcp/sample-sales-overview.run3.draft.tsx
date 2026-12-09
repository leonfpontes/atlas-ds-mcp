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
  value: string
  change: string
  direction: "up" | "down"
  isGood: boolean
}

const PERIOD = "Last 30 days compared with the previous 30 days"

const KPIS: Kpi[] = [
  {
    id: "gross-sales",
    label: "Gross sales",
    value: "$48,260",
    change: "+6.4%",
    direction: "up",
    isGood: true,
  },
  {
    id: "orders",
    label: "Orders",
    value: "1,284",
    change: "+3.1%",
    direction: "up",
    isGood: true,
  },
  {
    id: "average-order-value",
    label: "Average order value",
    value: "$37.58",
    change: "-1.2%",
    direction: "down",
    isGood: false,
  },
  {
    id: "refund-rate",
    label: "Refund rate",
    value: "2.8%",
    change: "+0.4 pts",
    direction: "up",
    isGood: false,
  },
]

export default function SalesOverviewPage() {
  return (
    <main className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Sales overview</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market · {PERIOD}</p>
      </header>

      <Alert variant="warning">
        <TriangleAlert />
        <AlertTitle>Sample data, not connected to the store</AlertTitle>
        <AlertDescription>
          The figures below are placeholders for reviewing the layout. They are not Fernhill Market sales records.
        </AlertDescription>
      </Alert>

      <section aria-label="Key figures" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((kpi) => {
          const TrendIcon = kpi.direction === "up" ? TrendingUp : TrendingDown
          const toneClass = kpi.isGood ? "text-success" : "text-destructive"
          const toneWord = kpi.isGood ? "Good" : "Needs attention"

          return (
            <Card key={kpi.id}>
              <CardHeader>
                <CardDescription>{kpi.label}</CardDescription>
                <CardAction>
                  <Badge variant="warning">
                    <TriangleAlert />
                    Example data
                  </Badge>
                </CardAction>
                <CardTitle className="text-3xl font-semibold tabular-nums">{kpi.value}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`flex items-center gap-1.5 text-sm font-medium ${toneClass}`}>
                  <TrendIcon aria-hidden="true" className="size-4" />
                  <span>{kpi.change}</span>
                  <span className="sr-only">{toneWord}</span>
                  <span className="text-muted-foreground font-normal">vs. previous period</span>
                </p>
              </CardContent>
            </Card>
          )
        })}
      </section>
    </main>
  )
}
