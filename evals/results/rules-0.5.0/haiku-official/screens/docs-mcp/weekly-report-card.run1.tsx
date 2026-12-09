import { Download, Info, TrendingDown, TrendingUp, Trophy } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const STORE_NAME = "Fernhill Market"
const WEEK_LABEL = "Week of 9–15 June"
const LAST_WEEK_REVENUE = 16905

const DAILY_SALES = [
  { day: "Monday", orders: 118, revenue: 2310 },
  { day: "Tuesday", orders: 127, revenue: 2486 },
  { day: "Wednesday", orders: 109, revenue: 2198 },
  { day: "Thursday", orders: 133, revenue: 2640 },
  { day: "Friday", orders: 166, revenue: 3412 },
  { day: "Saturday", orders: 182, revenue: 3870 },
  { day: "Sunday", orders: 81, revenue: 1504 },
]

const BEST_SELLER = {
  name: "Sourdough loaf, 500 g",
  unitsSold: 286,
  revenue: 1716,
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const integer = new Intl.NumberFormat("en-US")

function escapeCsv(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export default function WeeklyReportCard() {
  const thisWeekRevenue = DAILY_SALES.reduce((sum, d) => sum + d.revenue, 0)
  const totalOrders = DAILY_SALES.reduce((sum, d) => sum + d.orders, 0)
  const revenueDelta = thisWeekRevenue - LAST_WEEK_REVENUE
  const revenueDeltaRatio = revenueDelta / LAST_WEEK_REVENUE
  const isUp = revenueDelta >= 0
  const TrendIcon = isUp ? TrendingUp : TrendingDown
  const bestSellerShare = BEST_SELLER.revenue / thisWeekRevenue

  function downloadCsv() {
    const rows: (string | number)[][] = [
      ["Day", "Orders", "Revenue (USD)"],
      ...DAILY_SALES.map((d) => [d.day, d.orders, d.revenue]),
      ["Total", totalOrders, thisWeekRevenue],
    ]
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "fernhill-market-weekly-report.csv"
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success("Report downloaded as CSV")
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle>Weekly report card</CardTitle>
          <CardDescription>
            {STORE_NAME} · {WEEK_LABEL}
          </CardDescription>
          <CardAction>
            <Badge variant="warning">
              <Info />
              Example data
            </Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="grid gap-6 md:grid-cols-2">
          <section aria-labelledby="revenue-heading" className="space-y-2">
            <h2
              id="revenue-heading"
              className="text-sm font-medium text-muted-foreground"
            >
              Revenue this week
            </h2>
            <p className="text-3xl font-semibold tabular-nums text-foreground">
              {currency.format(thisWeekRevenue)}
            </p>
            <p
              className={`flex items-center gap-1.5 text-sm font-medium ${
                isUp ? "text-success" : "text-destructive"
              }`}
            >
              <TrendIcon aria-hidden="true" className="size-4" />
              {isUp ? "Up" : "Down"} {currency.format(Math.abs(revenueDelta))} (
              {isUp ? "+" : "-"}
              {percent.format(Math.abs(revenueDeltaRatio))}) vs last week
            </p>
            <p className="text-sm text-muted-foreground">
              Last week: {currency.format(LAST_WEEK_REVENUE)} ·{" "}
              {integer.format(totalOrders)} orders this week
            </p>
          </section>

          <section aria-labelledby="best-seller-heading" className="space-y-2">
            <h2
              id="best-seller-heading"
              className="text-sm font-medium text-muted-foreground"
            >
              Best-selling product
            </h2>
            <p className="flex items-center gap-2 text-xl font-semibold text-foreground">
              <Trophy aria-hidden="true" className="size-5 text-primary" />
              {BEST_SELLER.name}
            </p>
            <p className="text-sm text-muted-foreground">
              {integer.format(BEST_SELLER.unitsSold)} units sold ·{" "}
              {currency.format(BEST_SELLER.revenue)} (
              {percent.format(bestSellerShare)} of revenue)
            </p>
          </section>
        </CardContent>

        <CardContent>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">
            Daily breakdown
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Day</TableHead>
                <TableHead className="text-right">Orders</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DAILY_SALES.map((d) => (
                <TableRow key={d.day}>
                  <TableCell>{d.day}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {integer.format(d.orders)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {currency.format(d.revenue)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">Total</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {integer.format(totalOrders)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {currency.format(thisWeekRevenue)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>

        <CardFooter className="justify-end">
          <Button onClick={downloadCsv}>
            <Download />
            Download report as CSV
          </Button>
        </CardFooter>
      </Card>

      <Toaster />
    </div>
  )
}
