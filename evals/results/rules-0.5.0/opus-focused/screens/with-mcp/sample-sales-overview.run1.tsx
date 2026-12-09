import { TriangleAlert, ArrowUpRight, ArrowDownRight, Plug } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription, AlertAction } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"

type Kpi = {
  id: string
  label: string
  value: string
  change: string
  direction: "up" | "down"
  comparison: string
}

const PERIOD = "Last 30 days"

const SAMPLE_KPIS: Kpi[] = [
  { id: "revenue", label: "Revenue", value: "$48,260", change: "+12.4%", direction: "up", comparison: "vs. previous 30 days" },
  { id: "orders", label: "Orders", value: "1,284", change: "+8.1%", direction: "up", comparison: "vs. previous 30 days" },
  { id: "aov", label: "Average order value", value: "$37.59", change: "+3.9%", direction: "up", comparison: "vs. previous 30 days" },
  { id: "conversion", label: "Conversion rate", value: "2.7%", change: "−0.3 pts", direction: "down", comparison: "vs. previous 30 days" },
]

export default function SalesOverview() {
  const handleConnect = () => {
    toast("Store connection started", {
      description: "Real sales figures will replace the example data once the first sync finishes.",
    })
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Fernhill Market admin</p>
            <h1 className="text-2xl font-semibold">Sales overview</h1>
            <p className="text-sm text-muted-foreground">{PERIOD}</p>
          </div>
          <Button onClick={handleConnect}>
            <Plug aria-hidden="true" />
            Connect store
          </Button>
        </header>

        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>These numbers are example data</AlertTitle>
          <AlertDescription>
            Fernhill Market is not connected to a sales source yet, so nothing on this page was measured. Connect the store to see real revenue, orders and conversion.
          </AlertDescription>
          <AlertAction>
            <Button variant="outline" onClick={handleConnect}>
              Connect now
            </Button>
          </AlertAction>
        </Alert>

        <section aria-labelledby="kpi-heading" className="flex flex-col gap-3">
          <h2 id="kpi-heading" className="sr-only">
            Key figures (example data)
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SAMPLE_KPIS.map((kpi) => {
              const TrendIcon = kpi.direction === "up" ? ArrowUpRight : ArrowDownRight
              return (
                <Card key={kpi.id} className="border-t-4 border-t-warning-accent">
                  <CardHeader>
                    <CardDescription>{kpi.label}</CardDescription>
                    <CardAction>
                      <Badge variant="warning">
                        <TriangleAlert aria-hidden="true" />
                        Example data
                      </Badge>
                    </CardAction>
                    <CardTitle className="text-3xl font-semibold tabular-nums">
                      {kpi.value}
                      <span className="sr-only"> (example value)</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                      <TrendIcon className="size-4" aria-hidden="true" />
                      <span className="font-medium text-foreground tabular-nums">{kpi.change}</span>
                      <span>{kpi.comparison}</span>
                    </p>
                  </CardContent>
                  <CardFooter>
                    <p className="text-xs text-text-subtle">Not measured. Placeholder until the store is connected.</p>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        </section>
      </div>
      <Toaster />
    </main>
  )
}
