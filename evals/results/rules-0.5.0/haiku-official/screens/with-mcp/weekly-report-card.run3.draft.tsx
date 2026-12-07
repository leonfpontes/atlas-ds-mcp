import { Download, Trophy, TrendingDown, TrendingUp, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"

const WEEK_LABEL = "9–15 June"

const DAILY_SALES = [
  { day: "Monday", thisWeek: 6120, lastWeek: 5710 },
  { day: "Tuesday", thisWeek: 5890, lastWeek: 6035 },
  { day: "Wednesday", thisWeek: 6480, lastWeek: 6010 },
  { day: "Thursday", thisWeek: 6905, lastWeek: 6340 },
  { day: "Friday", thisWeek: 8745, lastWeek: 8120 },
  { day: "Saturday", thisWeek: 9840, lastWeek: 9265 },
  { day: "Sunday", thisWeek: 4280, lastWeek: 3880 },
]

const BEST_SELLER = {
  name: "Sourdough loaf",
  units: 412,
  revenue: 2266,
}

const CURRENCY = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function changePercent(current: number, previous: number): number {
  return ((current - previous) / previous) * 100
}

function formatChange(value: number): string {
  const sign = value >= 0 ? "+" : "-"
  return `${sign}${Math.abs(value).toFixed(1)}%`
}

function TrendBadge({ value }: { value: number }) {
  const up = value >= 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <Badge variant={up ? "success" : "destructive"}>
      <Icon />
      {formatChange(value)}
    </Badge>
  )
}

export default function WeeklyReportCard() {
  const totals = {
    thisWeek: DAILY_SALES.reduce((sum, d) => sum + d.thisWeek, 0),
    lastWeek: DAILY_SALES.reduce((sum, d) => sum + d.lastWeek, 0),
  }
  const totalChange = changePercent(totals.thisWeek, totals.lastWeek)
  const bestSellerShare = (BEST_SELLER.revenue / totals.thisWeek) * 100

  function handleDownload() {
    const rows: (string | number)[][] = [
      ["Day", "This week (USD)", "Last week (USD)", "Change (%)"],
      ...DAILY_SALES.map((d) => [
        d.day,
        d.thisWeek,
        d.lastWeek,
        changePercent(d.thisWeek, d.lastWeek).toFixed(1),
      ]),
      [
        "Total",
        totals.thisWeek,
        totals.lastWeek,
        totalChange.toFixed(1),
      ],
    ]
    const csv = rows.map((row) => row.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "fernhill-market-weekly-report.csv"
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success("Report downloaded")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Weekly report card</h1>
            <Badge variant="warning">
              <TriangleAlert />
              Example data
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">Fernhill Market · {WEEK_LABEL}</p>
        </div>
        <Button onClick={handleDownload}>
          <Download />
          Download CSV
        </Button>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>Revenue this week</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {CURRENCY.format(totals.thisWeek)}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <TrendBadge value={totalChange} />
              <span className="text-muted-foreground">vs last week</span>
            </div>
            <p className="text-muted-foreground">
              Last week: <span className="tabular-nums text-foreground">{CURRENCY.format(totals.lastWeek)}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-2">
              <Trophy className="size-4" />
              Best-selling product
            </CardDescription>
            <CardTitle className="text-xl">{BEST_SELLER.name}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <p className="tabular-nums text-foreground">
              {BEST_SELLER.units} units · {CURRENCY.format(BEST_SELLER.revenue)} revenue
            </p>
            <p className="text-muted-foreground">
              {bestSellerShare.toFixed(1)}% of this week&apos;s revenue
            </p>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Daily revenue</CardTitle>
          <CardDescription>Each day compared with the same day last week</CardDescription>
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
              {DAILY_SALES.map((d) => (
                <TableRow key={d.day}>
                  <TableCell>{d.day}</TableCell>
                  <TableCell className="text-right tabular-nums">{CURRENCY.format(d.thisWeek)}</TableCell>
                  <TableCell className="text-right tabular-nums">{CURRENCY.format(d.lastWeek)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end">
                      <TrendBadge value={changePercent(d.thisWeek, d.lastWeek)} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">Total</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {CURRENCY.format(totals.thisWeek)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {CURRENCY.format(totals.lastWeek)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end">
                    <TrendBadge value={totalChange} />
                  </div>
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
