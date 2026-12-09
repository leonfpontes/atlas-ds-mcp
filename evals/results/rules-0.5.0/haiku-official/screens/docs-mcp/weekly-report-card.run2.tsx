import { Download, TrendingDown, TrendingUp, Trophy, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

const STORE_NAME = "Fernhill Market"
const REPORT_PERIOD = "Week 24, 9–15 June"
const REPORT_FILE_NAME = "fernhill-market-weekly-report-week-24.csv"

const DAILY_SALES = [
  { day: "Monday", thisWeek: 1520, lastWeek: 1410 },
  { day: "Tuesday", thisWeek: 1640, lastWeek: 1530 },
  { day: "Wednesday", thisWeek: 1710, lastWeek: 1580 },
  { day: "Thursday", thisWeek: 1755, lastWeek: 1620 },
  { day: "Friday", thisWeek: 2310, lastWeek: 2095 },
  { day: "Saturday", thisWeek: 2465, lastWeek: 2230 },
  { day: "Sunday", thisWeek: 1080, lastWeek: 771 },
]

const BEST_SELLER = {
  name: "Fernhill Sourdough Loaf",
  unitsThisWeek: 318,
  unitsLastWeek: 287,
  revenueThisWeek: 1908,
}

const totalThisWeek = DAILY_SALES.reduce((sum, d) => sum + d.thisWeek, 0)
const totalLastWeek = DAILY_SALES.reduce((sum, d) => sum + d.lastWeek, 0)

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function percentChange(current: number, previous: number) {
  if (previous === 0) return 0
  return ((current - previous) / previous) * 100
}

function ChangeBadge({ current, previous }: { current: number; previous: number }) {
  const change = percentChange(current, previous)
  const isUp = change >= 0
  const Icon = isUp ? TrendingUp : TrendingDown

  return (
    <Badge variant={isUp ? "success" : "destructive"}>
      <Icon aria-hidden="true" />
      {isUp ? "+" : "−"}
      {Math.abs(change).toFixed(1)}% vs last week
    </Badge>
  )
}

function buildCsv() {
  const rows: (string | number)[][] = [
    [STORE_NAME, REPORT_PERIOD],
    [],
    ["Day", "This week (USD)", "Last week (USD)"],
    ...DAILY_SALES.map((d) => [d.day, d.thisWeek.toFixed(2), d.lastWeek.toFixed(2)]),
    ["Total", totalThisWeek.toFixed(2), totalLastWeek.toFixed(2)],
    [],
    ["Best-selling product", BEST_SELLER.name],
    ["Units sold this week", BEST_SELLER.unitsThisWeek],
    ["Units sold last week", BEST_SELLER.unitsLastWeek],
    ["Revenue this week (USD)", BEST_SELLER.revenueThisWeek.toFixed(2)],
  ]

  return rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n")
}

function downloadReportCsv() {
  const csv = buildCsv()
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")
  link.href = url
  link.download = REPORT_FILE_NAME
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)

  toast.success("Report downloaded as CSV")
}

export default function WeeklyReportCard() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
            <h1 className="text-2xl font-semibold">Weekly report card</h1>
            <p className="text-sm text-muted-foreground">{REPORT_PERIOD}</p>
          </div>
          <Button onClick={downloadReportCsv}>
            <Download aria-hidden="true" />
            Download report as CSV
          </Button>
        </header>

        <div>
          <Badge variant="warning">
            <TriangleAlert aria-hidden="true" />
            Example data
          </Badge>
        </div>

        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Revenue</CardTitle>
              <CardDescription>Total sales this week against last week</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-3xl font-semibold tabular-nums">
                {money.format(totalThisWeek)}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <ChangeBadge current={totalThisWeek} previous={totalLastWeek} />
                <span className="text-sm text-muted-foreground">
                  Last week {money.format(totalLastWeek)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Best-selling product</CardTitle>
              <CardDescription>Most units sold this week</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="size-5 text-primary" aria-hidden="true" />
                <p className="font-medium">{BEST_SELLER.name}</p>
              </div>
              <p className="text-3xl font-semibold tabular-nums">
                {BEST_SELLER.unitsThisWeek} units
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <ChangeBadge
                  current={BEST_SELLER.unitsThisWeek}
                  previous={BEST_SELLER.unitsLastWeek}
                />
                <span className="text-sm text-muted-foreground">
                  {money.format(BEST_SELLER.revenueThisWeek)} in sales
                </span>
              </div>
            </CardContent>
          </Card>
        </section>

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
                {DAILY_SALES.map((d) => (
                  <TableRow key={d.day}>
                    <TableCell>{d.day}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {money.format(d.thisWeek)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {money.format(d.lastWeek)}
                    </TableCell>
                    <TableCell className="text-right">
                      <ChangeBadge current={d.thisWeek} previous={d.lastWeek} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell className="font-medium">Total</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {money.format(totalThisWeek)}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {money.format(totalLastWeek)}
                  </TableCell>
                  <TableCell className="text-right">
                    <ChangeBadge current={totalThisWeek} previous={totalLastWeek} />
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>
      </div>
      <Toaster />
    </main>
  )
}
