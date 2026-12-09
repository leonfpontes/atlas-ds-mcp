import { CircleAlert, Download, Minus, TrendingDown, TrendingUp, Trophy } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Product = {
  name: string
  unitsSold: number
  revenue: number
}

const STORE_NAME = "Fernhill Market"
const WEEK_LABEL = "30 Nov – 6 Dec 2026"
const REPORT_FILENAME = "fernhill-market-weekly-report-2026-12-06.csv"
const CURRENCY = "USD"

// Example data: replace with the figures from the sales API.
const REVENUE_THIS_WEEK = 18420.5
const REVENUE_LAST_WEEK = 16975

const TOP_PRODUCTS: Product[] = [
  { name: "Oat Milk 1 L", unitsSold: 540, revenue: 2430 },
  { name: "Fernhill Sourdough Loaf", unitsSold: 412, revenue: 3296 },
  { name: "Free-range Eggs (12)", unitsSold: 268, revenue: 2412 },
  { name: "Cold-pressed Juice", unitsSold: 190, revenue: 1710 },
  { name: "Seasonal Apple Crate", unitsSold: 97, revenue: 1358 },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: CURRENCY,
})

const change = REVENUE_THIS_WEEK - REVENUE_LAST_WEEK
const changePercent = REVENUE_LAST_WEEK === 0 ? 0 : (change / REVENUE_LAST_WEEK) * 100
const trendDirection: "up" | "down" | "flat" =
  change > 0 ? "up" : change < 0 ? "down" : "flat"

// Best-selling = most units sold this week.
const BEST_SELLER = TOP_PRODUCTS.reduce((best, product) =>
  product.unitsSold > best.unitsSold ? product : best
)

function toCsvCell(value: string | number): string {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function buildReportCsv(): string {
  const summaryRows: (string | number)[][] = [
    ["Metric", "Value"],
    ["Store", STORE_NAME],
    ["Week", WEEK_LABEL],
    [`Revenue this week (${CURRENCY})`, REVENUE_THIS_WEEK.toFixed(2)],
    [`Revenue last week (${CURRENCY})`, REVENUE_LAST_WEEK.toFixed(2)],
    [`Change vs last week (${CURRENCY})`, change.toFixed(2)],
    ["Change vs last week (%)", changePercent.toFixed(1)],
    ["Best-selling product", BEST_SELLER.name],
  ]

  const productRows: (string | number)[][] = [
    ["Product", "Units sold", `Revenue (${CURRENCY})`],
    ...TOP_PRODUCTS.map((product) => [
      product.name,
      product.unitsSold,
      product.revenue.toFixed(2),
    ]),
  ]

  return [...summaryRows, [], ...productRows]
    .map((row) => row.map(toCsvCell).join(","))
    .join("\r\n")
}

function downloadReportCsv() {
  const blob = new Blob([buildReportCsv()], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = REPORT_FILENAME
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)

  toast.success("Report downloaded", { description: REPORT_FILENAME })
}

export default function WeeklyReportCard() {
  const TrendIcon =
    trendDirection === "up"
      ? TrendingUp
      : trendDirection === "down"
        ? TrendingDown
        : Minus
  const trendVariant =
    trendDirection === "up"
      ? "success"
      : trendDirection === "down"
        ? "destructive"
        : "secondary"
  const trendLabel =
    trendDirection === "flat"
      ? "No change"
      : `${change > 0 ? "+" : ""}${changePercent.toFixed(1)}%`
  const trendSentence =
    trendDirection === "up"
      ? `Up ${currency.format(change)} on last week`
      : trendDirection === "down"
        ? `Down ${currency.format(Math.abs(change))} on last week`
        : "Level with last week"

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Weekly report card</h1>
          <p className="text-sm text-muted-foreground">
            {STORE_NAME} · {WEEK_LABEL}
          </p>
          <div>
            <Badge variant="warning">
              <CircleAlert />
              Example data
            </Badge>
          </div>
        </div>
        <Button onClick={downloadReportCsv}>
          <Download />
          Download report as CSV
        </Button>
      </header>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue vs last week</CardTitle>
            <CardDescription>Sales this week compared with the week before</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-3xl font-semibold tabular-nums">
              {currency.format(REVENUE_THIS_WEEK)}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={trendVariant}>
                <TrendIcon />
                {trendLabel}
              </Badge>
              <span className="text-sm text-muted-foreground">{trendSentence}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Last week: <span className="tabular-nums text-foreground">{currency.format(REVENUE_LAST_WEEK)}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Best-selling product</CardTitle>
            <CardDescription>Most units sold this week</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="flex items-center gap-2 text-xl font-semibold">
              <Trophy className="size-5 text-muted-foreground" aria-hidden="true" />
              {BEST_SELLER.name}
            </p>
            <p className="text-sm text-muted-foreground">
              <span className="tabular-nums text-foreground">{BEST_SELLER.unitsSold.toLocaleString("en-US")}</span> units ·{" "}
              <span className="tabular-nums text-foreground">{currency.format(BEST_SELLER.revenue)}</span> revenue
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top products</CardTitle>
          <CardDescription>Units and revenue for the five best sellers</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Units sold</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {TOP_PRODUCTS.map((product) => (
                <TableRow key={product.name}>
                  <TableCell>{product.name}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {product.unitsSold.toLocaleString("en-US")}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {currency.format(product.revenue)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
