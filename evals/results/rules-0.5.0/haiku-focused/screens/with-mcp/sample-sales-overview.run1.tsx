import { DollarSign, ReceiptText, ShoppingBag, TrendingDown, TrendingUp, TriangleAlert, Users } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type Kpi = {
  id: string
  label: string
  value: string
  change: string
  direction: "up" | "down"
  icon: typeof DollarSign
}

const PERIOD = "Last 30 days"

const KPIS: Kpi[] = [
  {
    id: "revenue",
    label: "Revenue",
    value: "$48,260",
    change: "+8.4% vs previous 30 days",
    direction: "up",
    icon: DollarSign,
  },
  {
    id: "orders",
    label: "Orders",
    value: "1,284",
    change: "+3.1% vs previous 30 days",
    direction: "up",
    icon: ShoppingBag,
  },
  {
    id: "average-order",
    label: "Average order value",
    value: "$37.58",
    change: "−2.2% vs previous 30 days",
    direction: "down",
    icon: ReceiptText,
  },
  {
    id: "customers",
    label: "Active customers",
    value: "846",
    change: "+5.7% vs previous 30 days",
    direction: "up",
    icon: Users,
  },
]

export default function SalesOverviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Sales overview</h1>
        <p className="text-sm text-muted-foreground">
          Fernhill Market · {PERIOD}
        </p>
      </header>

      <Alert variant="warning">
        <TriangleAlert />
        <AlertTitle>These numbers are sample data</AlertTitle>
        <AlertDescription>
          The store is not connected to sales data yet. Do not use these figures for decisions.
        </AlertDescription>
      </Alert>

      <section aria-label="Key figures" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((kpi) => {
          const Trend = kpi.direction === "up" ? TrendingUp : TrendingDown
          const trendClass = kpi.direction === "up" ? "text-success" : "text-destructive"
          const Icon = kpi.icon
          return (
            <Card key={kpi.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Icon aria-hidden="true" className="size-4" />
                  {kpi.label}
                </CardTitle>
                <CardAction>
                  <Badge variant="warning">Example data</Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="text-3xl font-semibold tabular-nums text-foreground">{kpi.value}</p>
                <p className={`flex items-center gap-1 text-sm ${trendClass}`}>
                  <Trend aria-hidden="true" className="size-4" />
                  <span>{kpi.change}</span>
                </p>
                <CardDescription>{PERIOD}</CardDescription>
              </CardContent>
            </Card>
          )
        })}
      </section>
    </main>
  )
}
