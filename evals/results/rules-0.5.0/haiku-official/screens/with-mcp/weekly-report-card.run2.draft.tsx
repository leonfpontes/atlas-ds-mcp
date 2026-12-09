import { Download, Info, TrendingDown, TrendingUp, Trophy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

const WEEK_LABEL = "Mon 9 – Sun 15 June"

const DAILY_REVENUE = [
  { day: "Mon", thisWeek: 1620.5, lastWeek: 1480.0 },
  { day: "Tue", thisWeek: 1544.25, lastWeek: 1502.75 },
  { day: "Wed", thisWeek: 1698.0, lastWeek: 1555.5 },
  { day: "Thu", thisWeek: 1725.75, lastWeek: 1589.0 },
  { day: "Fri", thisWeek: 2384.0, lastWeek: 2011.25 },
  { day: "Sat", thisWeek: 2612.5, lastWeek: 2377.0 },
  { day: "Sun", thisWeek: 1895.5, lastWeek: 1790.5 },
]

const BEST_SELLER = {
  name: "Sourdough loaf",
  units: 318,
  revenue: 1431.0,
  previousUnits: 276,
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function percentChange(current: number, previous: number) {
  return previous === 0 ? 0 : ((current - previous) / previous) * 100
}

function formatPercent(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`
}

export default function WeeklyReportCard() {
  const totals = DAILY_REVENUE.reduce(
    (acc, row) => ({
      thisWeek: acc.thisWeek + row.thisWeek,
      lastWeek: acc.lastWeek + row.lastWeek,
    }),
    { thisWeek: 0, lastWeek: 0 }
  )
  const totalChange = percentChange(totals.thisWeek, totals.lastWeek)
  const revenueUp = totalChange >= 0
  const RevenueTrend = revenueUp ? TrendingUp : TrendingDown
  const bestSellerChange = percentChange(BEST_SELLER.units, BEST_SELLER.previousUnits)
  const bestSellerUp = bestSellerChange >= 0

  function downloadCsv() {
    const rows: (string | number)[][] = [
      ["Day", "This week (USD)", "Last week (USD)", "Change (%)"],
      ...DAILY_REVENUE.map((row) => [
        row.day,
        row.thisWeek.toFixed(2),
        row.lastWeek.toFixed(2),
        percentChange(row.thisWeek, row.lastWeek).toFixed(1),
      ]),
      ["Total", totals.thisWeek.toFixed(2), totals.lastWeek.toFixed(2), totalChange.toFixed(1)],
    ]
    const csv = rows.map((row) => row.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "fernhill-weekly-report.csv"
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success("Report downloaded as CSV")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Weekly report card</h1>
            <Badge variant="warning">
              <Info />
              Example data
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Fernhill Market · {WEEK_LABEL}
          </p>
        </div>
        <Button onClick={downloadCsv}>
          <Download />
          Download report as CSV
        </Button>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue vs last week</CardTitle>
            <CardDescription>Total sales, Monday to Sunday</CardDescription>
            <CardAction>
              <Badge variant={revenueUp ? "success" : "destructive"}>
                <RevenueTrend />
                {formatPercent(totalChange)}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <p className="text-3xl font-semibold tabular-nums">{currency.format(totals.thisWeek)}</p>
            <p className="text-sm text-muted-foreground">
              Last week: <span className="tabular-nums">{currency.format(totals.lastWeek)}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Best-selling product</CardTitle>
            <CardDescription>Most units sold this week</CardDescription>
            <CardAction>
              <Badge variant={bestSellerUp ? "success" : "destructive"}>
                {bestSellerUp ? <TrendingUp /> : <TrendingDown />}
                {formatPercent(bestSellerChange)} units
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Trophy className="size-5 text-primary" aria-hidden="true" />
              <p className="text-xl font-semibold">{BEST_SELLER.name}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="tabular-nums">{BEST_SELLER.units}</span> units ·{" "}
              <span className="tabular-nums">{currency.format(BEST_SELLER.revenue)}</span> revenue
            </p>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Daily revenue</CardTitle>
          <CardDescription>This week compared with last week, by day</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Day</TableHead>
                <TableHead className="text-right">This week</TableHead>
                <TableHead className="text-right">Last week</TableHead>
                <TableHead className="text-right">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DAILY_REVENUE.map((row) => {
                const change = percentChange(row.thisWeek, row.lastWeek)
                const up = change >= 0
                const Icon = up ? TrendingUp : TrendingDown
                return (
                  <TableRow key={row.day}>
                    <TableCell className="font-medium">{row.day}</TableCell>
                    <TableCell className="text-right tabular-nums">{currency.format(row.thisWeek)}</TableCell>
                    <TableCell className="text-right tabular-nums">{currency.format(row.lastWeek)}</TableCell>
                    <TableCell className={`text-right tabular-nums ${up ? "text-success" : "text-destructive"}`}>
                      <span className="inline-flex items-center gap-1">
                        <Icon className="size-4" aria-hidden="true" />
                        {formatPercent(change)}
                      </span>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">Total</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{currency.format(totals.thisWeek)}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{currency.format(totals.lastWeek)}</TableCell>
                <TableCell className={`text-right font-semibold tabular-nums ${revenueUp ? "text-success" : "text-destructive"}`}>
                  <span className="inline-flex items-center gap-1">
                    <RevenueTrend className="size-4" aria-hidden="true" />
                    {formatPercent(totalChange)}
                  </span>
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <Toaster />
    </main>
  )
}
