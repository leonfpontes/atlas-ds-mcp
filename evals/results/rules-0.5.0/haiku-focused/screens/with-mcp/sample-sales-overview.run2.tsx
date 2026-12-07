import type { ComponentType } from "react"
import { TriangleAlert, TrendingUp, TrendingDown, BadgeDollarSign, ShoppingCart, Receipt, Users } from "lucide-react"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardAction, CardContent } from "@/components/ui/card"

type Kpi = {
  id: string
  label: string
  value: string
  change: string
  up: boolean
  description: string
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>
}

const PERIOD = "Last 30 days"

const KPIS: Kpi[] = [
  {
    id: "gross-sales",
    label: "Gross sales",
    value: "$48,260",
    change: "+8.4% vs previous period",
    up: true,
    description: "Total paid order value",
    icon: BadgeDollarSign,
  },
  {
    id: "orders",
    label: "Orders",
    value: "1,284",
    change: "+5.1% vs previous period",
    up: true,
    description: "Completed checkouts",
    icon: ShoppingCart,
  },
  {
    id: "average-basket",
    label: "Average basket",
    value: "$37.58",
    change: "−2.3% vs previous period",
    up: false,
    description: "Sales divided by orders",
    icon: Receipt,
  },
  {
    id: "returning-customers",
    label: "Returning customers",
    value: "42%",
    change: "+3.0 pts vs previous period",
    up: true,
    description: "Share of buyers with an earlier order",
    icon: Users,
  },
]

export default function SalesOverviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Fernhill Market · Admin</p>
        <h1 className="text-2xl font-semibold tracking-tight">Sales overview</h1>
        <p className="text-sm text-muted-foreground">{PERIOD}</p>
      </header>

      <Alert variant="warning">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Example data</AlertTitle>
        <AlertDescription>
          These numbers are samples, not store results. They will be replaced when Fernhill Market
          is connected to live sales data.
        </AlertDescription>
      </Alert>

      <section aria-label="Key figures" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((kpi) => {
          const Icon = kpi.icon
          const Trend = kpi.up ? TrendingUp : TrendingDown
          return (
            <Card key={kpi.id} className="gap-4">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.label}</CardTitle>
                <CardAction>
                  <Badge variant="warning">Example data</Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
                  <span className="text-3xl font-semibold tabular-nums">{kpi.value}</span>
                </div>
                <p className="flex items-center gap-1.5 text-sm">
                  <Trend className={kpi.up ? "size-4 text-success" : "size-4 text-destructive"} aria-hidden="true" />
                  <span className={kpi.up ? "text-success" : "text-destructive"}>{kpi.change}</span>
                </p>
                <p className="text-sm text-muted-foreground">{kpi.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </section>
    </main>
  )
}
