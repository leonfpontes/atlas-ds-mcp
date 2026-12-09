import { useState } from "react"
import { ArrowDownRight, ArrowUpRight, CircleAlert, Download, Trophy } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

const STORE_NAME = "Fernhill Market"
const REPORT_PERIOD_LABEL = "Nov 30 – Dec 6, 2026"
const CSV_FILENAME = "fernhill-market-weekly-report-2026-11-30.csv"

// Example data. Replace with the figures from the sales API.
const DAILY_SALES = [
  { date: "2026-11-30", day: "Mon", revenue: 1642.5, lastWeekRevenue: 1480.0 },
  { date: "2026-12-01", day: "Tue", revenue: 1588.2, lastWeekRevenue: 1502.6 },
  { date: "2026-12-02", day: "Wed", revenue: 1703.75, lastWeekRevenue: 1566.1 },
  { date: "2026-12-03", day: "Thu", revenue: 1699.0, lastWeekRevenue: 1514.8 },
  { date: "2026-12-04", day: "Fri", revenue: 1845.3, lastWeekRevenue: 1690.25 },
  { date: "2026-12-05", day: "Sat", revenue: 2214.65, lastWeekRevenue: 2001.45 },
  { date: "2026-12-06", day: "Sun", revenue: 1787.1, lastWeekRevenue: 1581.6 },
]

const BEST_SELLER = {
  name: "Fernhill Honey Oat Loaf",
  category: "Bakery",
  unitsSold: 214,
  unitsLastWeek: 187,
  revenue: 1926.0,
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
})
const unsignedPercent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })

function percentChange(current: number, previous: number): number {
  if (previous === 0) return 0
  return (current - previous) / previous
}

function escapeCsv(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function buildCsv(): string {
  const header = ["Date", "Day", "Revenue this week (USD)", "Revenue last week (USD)", "Change (USD)"]
  const rows = DAILY_SALES.map((row) => [
    row.date,
    row.day,
    row.revenue.toFixed(2),
    row.lastWeekRevenue.toFixed(2),
    (row.revenue - row.lastWeekRevenue).toFixed(2),
  ])
  const thisWeek = DAILY_SALES.reduce((sum, row) => sum + row.revenue, 0)
  const lastWeek = DAILY_SALES.reduce((sum, row) => sum + row.lastWeekRevenue, 0)
  const total = ["Total", "", thisWeek.toFixed(2), lastWeek.toFixed(2), (thisWeek - lastWeek).toFixed(2)]

  return [header, ...rows, total].map((line) => line.map(escapeCsv).join(",")).join("\r\n")
}

export default function WeeklyReportCard() {
  const [downloadError, setDownloadError] = useState<string | null>(null)

  const revenueThisWeek = DAILY_SALES.reduce((sum, row) => sum + row.revenue, 0)
  const revenueLastWeek = DAILY_SALES.reduce((sum, row) => sum + row.lastWeekRevenue, 0)
  const revenueDelta = revenueThisWeek - revenueLastWeek
  const revenueChange = percentChange(revenueThisWeek, revenueLastWeek)
  const revenueUp = revenueDelta >= 0

  const bestSellerChange = percentChange(BEST_SELLER.unitsSold, BEST_SELLER.unitsLastWeek)
  const bestSellerUp = bestSellerChange >= 0
  const bestSellerShare = revenueThisWeek === 0 ? 0 : BEST_SELLER.revenue / revenueThisWeek

  function handleDownload() {
    try {
      const blob = new Blob([buildCsv()], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = CSV_FILENAME
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      setDownloadError(null)
      toast.success("Report downloaded")
    } catch {
      setDownloadError("The CSV could not be created. Try again, or check that your browser allows downloads.")
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
          <h1 className="text-2xl font-semibold">Weekly report card</h1>
          <p className="text-sm text-muted-foreground">Week of {REPORT_PERIOD_LABEL}, compared with the week before</p>
        </div>
        <Button onClick={handleDownload}>
          <Download />
          Download CSV
        </Button>
      </div>

      {downloadError && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Download failed</AlertTitle>
          <AlertDescription>{downloadError}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>Revenue this week</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{currency.format(revenueThisWeek)}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={revenueUp ? "success" : "destructive"}>
                {revenueUp ? <ArrowUpRight /> : <ArrowDownRight />}
                {percent.format(revenueChange)} vs last week
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {revenueUp ? "Up" : "Down"} {currency.format(Math.abs(revenueDelta))} from{" "}
              {currency.format(revenueLastWeek)} last week.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Best-selling product</CardDescription>
            <CardTitle className="text-xl">{BEST_SELLER.name}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">
                <Trophy />
                {BEST_SELLER.category}
              </Badge>
              <Badge variant={bestSellerUp ? "success" : "destructive"}>
                {bestSellerUp ? <ArrowUpRight /> : <ArrowDownRight />}
                {percent.format(bestSellerChange)} units
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {BEST_SELLER.unitsSold} units sold, {currency.format(BEST_SELLER.revenue)} or{" "}
              {unsignedPercent.format(bestSellerShare)} of this week’s revenue. Last week: {BEST_SELLER.unitsLastWeek}{" "}
              units.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daily revenue</CardTitle>
          <CardDescription>Each day this week against the same day last week</CardDescription>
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
              {DAILY_SALES.map((row) => {
                const delta = row.revenue - row.lastWeekRevenue
                return (
                  <TableRow key={row.date}>
                    <TableCell>
                      {row.day}, {shortDate.format(new Date(`${row.date}T00:00:00`))}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{currency.format(row.revenue)}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">
                      {currency.format(row.lastWeekRevenue)}
                    </TableCell>
                    <TableCell
                      className={`text-right tabular-nums ${delta >= 0 ? "text-success" : "text-destructive"}`}
                    >
                      {delta >= 0 ? "+" : "−"}
                      {currency.format(Math.abs(delta))}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">Week total</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {currency.format(revenueThisWeek)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums text-muted-foreground">
                  {currency.format(revenueLastWeek)}
                </TableCell>
                <TableCell
                  className={`text-right font-semibold tabular-nums ${revenueUp ? "text-success" : "text-destructive"}`}
                >
                  {revenueUp ? "+" : "−"}
                  {currency.format(Math.abs(revenueDelta))}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <Toaster position="bottom-right" />
    </div>
  )
}
