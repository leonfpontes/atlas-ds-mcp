import { useMemo, useCallback } from "react"
import { Download, TrendingUp, TrendingDown, Trophy, Receipt, DollarSign } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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

const STORE_NAME = "Fernhill Market"
const PERIOD_LABEL = "Mar 10 – Mar 16, 2025"
const COMPARISON_LABEL = "Mar 3 – Mar 9, 2025"
const REPORT_DATE = "2025-03-16"

const SUMMARY = {
  revenueThisWeek: 18420.5,
  revenueLastWeek: 16890.25,
  transactionsThisWeek: 1243,
  transactionsLastWeek: 1190,
}

const PRODUCTS = [
  { id: "p-101", name: "Organic Free-Range Eggs (12)", category: "Dairy & Eggs", unitsSold: 412, revenue: 3296.0 },
  { id: "p-214", name: "Sourdough Loaf", category: "Bakery", unitsSold: 356, revenue: 2492.0 },
  { id: "p-087", name: "Cold Brew Coffee 500ml", category: "Beverages", unitsSold: 298, revenue: 1788.0 },
  { id: "p-330", name: "Avocado (Single)", category: "Produce", unitsSold: 521, revenue: 1042.0 },
  { id: "p-462", name: "Oat Milk 1L", category: "Dairy Alternatives", unitsSold: 244, revenue: 1220.0 },
  { id: "p-519", name: "Dark Chocolate Bar 85%", category: "Snacks", unitsSold: 187, revenue: 748.0 },
]

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const integer = new Intl.NumberFormat("en-US")

function percentChange(current: number, previous: number): number {
  if (previous === 0) return 0
  return ((current - previous) / previous) * 100
}

function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toFixed(1)}%`
}

function escapeCsvCell(value: string | number): string {
  const text = String(value)
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export default function WeeklyReportCard() {
  const revenueChange = useMemo(
    () => percentChange(SUMMARY.revenueThisWeek, SUMMARY.revenueLastWeek),
    []
  )
  const transactionChange = useMemo(
    () => percentChange(SUMMARY.transactionsThisWeek, SUMMARY.transactionsLastWeek),
    []
  )
  const revenueDelta = SUMMARY.revenueThisWeek - SUMMARY.revenueLastWeek
  const isRevenueUp = revenueChange >= 0

  const bestSeller = useMemo(
    () =>
      PRODUCTS.reduce((best, product) =>
        product.unitsSold > best.unitsSold ? product : best
      ),
    []
  )

  const sortedProducts = useMemo(
    () => [...PRODUCTS].sort((a, b) => b.revenue - a.revenue),
    []
  )

  const handleDownloadCsv = useCallback(() => {
    try {
      const header = ["Product", "Category", "Units Sold", "Revenue (USD)"]
      const productRows = sortedProducts.map((product) => [
        product.name,
        product.category,
        product.unitsSold,
        product.revenue.toFixed(2),
      ])
      const summaryRows = [
        [],
        ["Store", STORE_NAME],
        ["Period", PERIOD_LABEL],
        ["Comparison Period", COMPARISON_LABEL],
        ["Revenue This Week (USD)", SUMMARY.revenueThisWeek.toFixed(2)],
        ["Revenue Last Week (USD)", SUMMARY.revenueLastWeek.toFixed(2)],
        ["Revenue Change (%)", revenueChange.toFixed(1)],
        ["Transactions This Week", SUMMARY.transactionsThisWeek],
        ["Transactions Last Week", SUMMARY.transactionsLastWeek],
        ["Best-Selling Product", bestSeller.name],
      ]

      const lines = [header, ...productRows, ...summaryRows]
        .map((row) => row.map(escapeCsvCell).join(","))
        .join("\r\n")

      const blob = new Blob([lines], { type: "text/csv;charset=utf-8;" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `fernhill-weekly-report-${REPORT_DATE}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)

      toast.success("Report downloaded", {
        description: `fernhill-weekly-report-${REPORT_DATE}.csv`,
      })
    } catch {
      toast.error("Could not download the report", {
        description: "Please try again in a moment.",
      })
    }
  }, [bestSeller, revenueChange, sortedProducts])

  return (
    <Card className="mx-auto w-full max-w-3xl">
      <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-xl">Weekly Report Card</CardTitle>
          <CardDescription>
            {STORE_NAME} · {PERIOD_LABEL}
          </CardDescription>
        </div>
        <Badge variant="outline" className="w-fit">
          vs. {COMPARISON_LABEL}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border bg-card p-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Revenue</span>
              <DollarSign className="size-4" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {currency.format(SUMMARY.revenueThisWeek)}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant={isRevenueUp ? "default" : "destructive"} className="gap-1">
                {isRevenueUp ? (
                  <TrendingUp className="size-3" aria-hidden="true" />
                ) : (
                  <TrendingDown className="size-3" aria-hidden="true" />
                )}
                {formatPercent(revenueChange)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {isRevenueUp ? "+" : "-"}
                {currency.format(Math.abs(revenueDelta))} vs last week
              </span>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Transactions</span>
              <Receipt className="size-4" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {integer.format(SUMMARY.transactionsThisWeek)}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant="secondary">{formatPercent(transactionChange)}</Badge>
              <span className="text-xs text-muted-foreground">
                from {integer.format(SUMMARY.transactionsLastWeek)} last week
              </span>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Best seller</span>
              <Trophy className="size-4" aria-hidden="true" />
            </div>
            <p className="mt-2 text-base font-semibold leading-snug">{bestSeller.name}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {integer.format(bestSeller.unitsSold)} units sold ·{" "}
              {currency.format(bestSeller.revenue)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-medium">Top products by revenue</h3>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">
                      <span className="flex items-center gap-2">
                        {product.id === bestSeller.id && (
                          <Trophy className="size-3.5 text-amber-500" aria-label="Best seller" />
                        )}
                        {product.name}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{product.category}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {integer.format(product.unitsSold)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currency.format(product.revenue)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Export includes product sales and weekly totals.
        </p>
        <Button onClick={handleDownloadCsv} className="w-full sm:w-auto">
          <Download className="mr-2 size-4" aria-hidden="true" />
          Download CSV
        </Button>
      </CardFooter>
    </Card>
  )
}
