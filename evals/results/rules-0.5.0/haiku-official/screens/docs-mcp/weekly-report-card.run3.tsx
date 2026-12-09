import { Download, TrendingDown, TrendingUp, Trophy } from "lucide-react"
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
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

const STORE_NAME = "Fernhill Market"
const WEEK_LABEL = "Week of 3–9 March"
const WEEK_FILE_SLUG = "2025-03-03_to_2025-03-09"
const LAST_WEEK_REVENUE = 11532

// Example data: these figures are not measured yet.
const PRODUCTS = [
  { name: "Sourdough loaf", units: 318, revenue: 1908, isOther: false },
  { name: "Organic oat milk 1 L", units: 642, revenue: 2247, isOther: false },
  { name: "Free-range eggs (12)", units: 411, revenue: 2466, isOther: false },
  { name: "Seasonal strawberries 500 g", units: 296, revenue: 1480, isOther: false },
  { name: "Dark roast coffee 250 g", units: 188, revenue: 2632, isOther: false },
  { name: "Other products", units: 512, revenue: 1747, isOther: true },
]

const TOTAL_REVENUE = PRODUCTS.reduce((sum, p) => sum + p.revenue, 0)
const TOTAL_UNITS = PRODUCTS.reduce((sum, p) => sum + p.units, 0)
const REVENUE_DIFF = TOTAL_REVENUE - LAST_WEEK_REVENUE
const REVENUE_CHANGE_PCT = (REVENUE_DIFF / LAST_WEEK_REVENUE) * 100
const REVENUE_UP = REVENUE_DIFF >= 0

const BEST_SELLER = PRODUCTS.filter((p) => !p.isOther).reduce((best, p) =>
  p.revenue > best.revenue ? p : best
)

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const number = new Intl.NumberFormat("en-US")

function shareOf(revenue: number): number {
  return (revenue / TOTAL_REVENUE) * 100
}

function escapeCsvCell(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function toCsv(rows: (string | number)[][]): string {
  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\n")
}

export default function WeeklyReportCard() {
  const TrendIcon = REVENUE_UP ? TrendingUp : TrendingDown

  function downloadCsv() {
    const rows: (string | number)[][] = [
      ["Product", "Units sold", "Revenue (USD)", "Share of revenue (%)"],
      ...PRODUCTS.map((p) => [
        p.name,
        p.units,
        p.revenue,
        shareOf(p.revenue).toFixed(1),
      ]),
      ["Total", TOTAL_UNITS, TOTAL_REVENUE, "100.0"],
    ]

    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `fernhill-market-report-${WEEK_FILE_SLUG}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)

    toast.success("Report downloaded as CSV")
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster />

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Weekly report card
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">{WEEK_LABEL}</span>
              <Badge variant="warning">Example data</Badge>
            </div>
          </div>

          <Button onClick={downloadCsv}>
            <Download />
            Download report as CSV
          </Button>
        </header>

        <section className="grid gap-4 md:grid-cols-3" aria-label="Weekly summary">
          <Card>
            <CardHeader>
              <CardDescription>Revenue this week</CardDescription>
              <CardTitle className="text-3xl">
                {currency.format(TOTAL_REVENUE)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={REVENUE_UP ? "success" : "destructive"}>
                  <TrendIcon />
                  {REVENUE_UP ? "+" : "−"}
                  {Math.abs(REVENUE_CHANGE_PCT).toFixed(1)}%
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {REVENUE_UP ? "up" : "down"} {currency.format(Math.abs(REVENUE_DIFF))} vs last week
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Revenue last week</CardDescription>
              <CardTitle className="text-3xl">
                {currency.format(LAST_WEEK_REVENUE)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Comparison base for this week&apos;s change.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Best seller by revenue</CardDescription>
              <CardTitle className="text-xl">{BEST_SELLER.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success">
                  <Trophy />
                  Top seller
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {number.format(BEST_SELLER.units)} units ·{" "}
                  {currency.format(BEST_SELLER.revenue)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {shareOf(BEST_SELLER.revenue).toFixed(1)}% of this week&apos;s revenue
              </p>
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Revenue by product</CardTitle>
            <CardDescription>{WEEK_LABEL}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Units sold</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PRODUCTS.map((product) => (
                  <TableRow key={product.name}>
                    <TableCell className="font-medium">
                      {product.name}
                      {product === BEST_SELLER && (
                        <Badge variant="success" className="ml-2">
                          <Trophy />
                          Top seller
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {number.format(product.units)}
                    </TableCell>
                    <TableCell className="text-right">
                      {currency.format(product.revenue)}
                    </TableCell>
                    <TableCell className="text-right">
                      {shareOf(product.revenue).toFixed(1)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell className="font-semibold">Total</TableCell>
                  <TableCell className="text-right font-semibold">
                    {number.format(TOTAL_UNITS)}
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {currency.format(TOTAL_REVENUE)}
                  </TableCell>
                  <TableCell className="text-right font-semibold">100.0%</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
