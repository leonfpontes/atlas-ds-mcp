import { Download, Trophy, TrendingDown, TrendingUp, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

const STORE_NAME = "Fernhill Market"
const WEEK_LABEL = "Week of 9–15 June"

const DAILY_REVENUE = [
  { day: "Monday", thisWeek: 2310.4, lastWeek: 2105.1 },
  { day: "Tuesday", thisWeek: 2475.25, lastWeek: 2290.6 },
  { day: "Wednesday", thisWeek: 2612.8, lastWeek: 2388.0 },
  { day: "Thursday", thisWeek: 2540.15, lastWeek: 2317.45 },
  { day: "Friday", thisWeek: 3280.9, lastWeek: 2961.35 },
  { day: "Saturday", thisWeek: 3520.6, lastWeek: 3218.9 },
  { day: "Sunday", thisWeek: 1680.4, lastWeek: 1613.6 },
]

const BEST_SELLER = {
  name: "Free-range eggs, dozen",
  unitsSold: 412,
  revenue: 1648.0,
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
})

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

function changeRatio(current: number, previous: number) {
  return previous === 0 ? 0 : (current - previous) / previous
}

function escapeCsv(value: string | number) {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export default function WeeklyReportCard() {
  const thisWeekTotal = sum(DAILY_REVENUE.map((row) => row.thisWeek))
  const lastWeekTotal = sum(DAILY_REVENUE.map((row) => row.lastWeek))
  const ratio = changeRatio(thisWeekTotal, lastWeekTotal)
  const isUp = ratio >= 0
  const TrendIcon = isUp ? TrendingUp : TrendingDown

  function downloadCsv() {
    const lines = [
      ["Day", "This week (USD)", "Last week (USD)"],
      ...DAILY_REVENUE.map((row) => [row.day, row.thisWeek.toFixed(2), row.lastWeek.toFixed(2)]),
      ["Total", thisWeekTotal.toFixed(2), lastWeekTotal.toFixed(2)],
    ]
      .map((cells) => cells.map(escapeCsv).join(","))
      .join("\n")

    const blob = new Blob([lines], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `fernhill-market-report-${WEEK_LABEL.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success("Report downloaded as CSV")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
          <h1 className="text-2xl font-semibold tracking-tight">Weekly report</h1>
          <p className="text-sm text-muted-foreground">{WEEK_LABEL}</p>
        </div>
        <Badge variant="warning">
          <TriangleAlert aria-hidden="true" />
          Example data
        </Badge>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>Total sales this week compared with last week</CardDescription>
            <CardAction>
              <Badge variant={isUp ? "success" : "destructive"}>
                <TrendIcon aria-hidden="true" />
                {isUp ? "Up" : "Down"} {percent.format(ratio)}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-4xl font-semibold tabular-nums">{currency.format(thisWeekTotal)}</p>
            <p className="text-sm text-muted-foreground">
              Last week: <span className="tabular-nums text-foreground">{currency.format(lastWeekTotal)}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Best-selling product</CardTitle>
            <CardDescription>Most units sold this week</CardDescription>
            <CardAction>
              <Trophy className="size-5 text-muted-foreground" aria-hidden="true" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-xl font-semibold">{BEST_SELLER.name}</p>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex flex-col gap-1">
                <dt className="text-muted-foreground">Units sold</dt>
                <dd className="text-lg font-semibold tabular-nums">{BEST_SELLER.unitsSold}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-muted-foreground">Revenue</dt>
                <dd className="text-lg font-semibold tabular-nums">{currency.format(BEST_SELLER.revenue)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daily revenue</CardTitle>
          <CardDescription>This week against last week, day by day</CardDescription>
          <CardAction>
            <Button onClick={downloadCsv}>
              <Download aria-hidden="true" />
              Download CSV
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Day</TableHead>
                <TableHead className="text-right">This week</TableHead>
                <TableHead className="text-right">Last week</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DAILY_REVENUE.map((row) => (
                <TableRow key={row.day}>
                  <TableCell>{row.day}</TableCell>
                  <TableCell className="text-right tabular-nums">{currency.format(row.thisWeek)}</TableCell>
                  <TableCell className="text-right tabular-nums">{currency.format(row.lastWeek)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">Total</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{currency.format(thisWeekTotal)}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{currency.format(lastWeekTotal)}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <Toaster />
    </main>
  )
}
