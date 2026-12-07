import { useMemo } from "react"
import { ArrowDownRight, ArrowUpRight, Download, Minus, Trophy } from "lucide-react"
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

// Example data. Replace with the store's weekly figures when the API is connected.
const STORE_NAME = "Fernhill Market"
const CURRENCY = "USD"
const THIS_WEEK = {
  label: "Nov 30 – Dec 6, 2026",
  fileDate: "2026-12-06",
  revenue: 18420.5,
}
const LAST_WEEK = {
  label: "Nov 23 – Nov 29, 2026",
  revenue: 16980,
}
const PRODUCT_SALES = [
  { id: "P-101", name: "Fernhill Sourdough Loaf", unitsSold: 412, revenue: 2884 },
  { id: "P-214", name: "Cold-Pressed Orange Juice 1 L", unitsSold: 298, revenue: 1788 },
  { id: "P-087", name: "Free-Range Eggs (dozen)", unitsSold: 265, revenue: 1855 },
  { id: "P-333", name: "Oat Milk 1 L", unitsSold: 221, revenue: 1326 },
  { id: "P-158", name: "Organic Bananas (kg)", unitsSold: 190, revenue: 855 },
]

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: CURRENCY,
})

const percentFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

function formatMoney(value: number) {
  return moneyFormatter.format(value)
}

function escapeCsvCell(value: string | number) {
  const text = String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function buildCsv(
  change: number,
  best: (typeof PRODUCT_SALES)[number] | undefined,
) {
  const rows: (string | number)[][] = [
    [`${STORE_NAME} weekly report`],
    ["Week", THIS_WEEK.label],
    ["Revenue this week", THIS_WEEK.revenue.toFixed(2)],
    ["Revenue last week", LAST_WEEK.revenue.toFixed(2)],
    ["Change vs last week (%)", change.toFixed(1)],
    ["Best-selling product", best?.name ?? ""],
    [],
    ["Product ID", "Product", "Units sold", "Revenue"],
    ...PRODUCT_SALES.map((p) => [p.id, p.name, p.unitsSold, p.revenue.toFixed(2)]),
  ]
  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n")
}

export default function WeeklyReportCard() {
  const change = useMemo(
    () => ((THIS_WEEK.revenue - LAST_WEEK.revenue) / LAST_WEEK.revenue) * 100,
    [],
  )

  const bestSeller = useMemo(
    () =>
      PRODUCT_SALES.reduce<(typeof PRODUCT_SALES)[number] | undefined>(
        (best, p) => (!best || p.unitsSold > best.unitsSold ? p : best),
        undefined,
      ),
    [],
  )

  const revenueDelta = THIS_WEEK.revenue - LAST_WEEK.revenue
  const trend =
    change > 0
      ? { variant: "success" as const, Icon: ArrowUpRight, text: "Up" }
      : change < 0
        ? { variant: "destructive" as const, Icon: ArrowDownRight, text: "Down" }
        : { variant: "secondary" as const, Icon: Minus, text: "Flat" }

  function downloadCsv() {
    try {
      const csv = buildCsv(change, bestSeller)
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `fernhill-market-weekly-report-${THIS_WEEK.fileDate}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      toast.success("Report downloaded")
    } catch {
      toast.error("Couldn't download the report. Try again.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Weekly report card</h1>
          <p className="text-sm text-muted-foreground">
            {STORE_NAME} · Week of {THIS_WEEK.label}
          </p>
        </div>
        <Button onClick={downloadCsv}>
          <Download />
          Download CSV
        </Button>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>Revenue this week</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {formatMoney(THIS_WEEK.revenue)}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={trend.variant}>
                <trend.Icon />
                {trend.text} {percentFormatter.format(Math.abs(change))}% vs last week
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground tabular-nums">
              {revenueDelta >= 0 ? "+" : "−"}
              {formatMoney(Math.abs(revenueDelta))} compared with {formatMoney(LAST_WEEK.revenue)} in{" "}
              {LAST_WEEK.label}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Best-selling product</CardDescription>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="size-5 text-primary" aria-hidden="true" />
              {bestSeller?.name ?? "No sales this week"}
            </CardTitle>
          </CardHeader>
          {bestSeller && (
            <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground tabular-nums">
              <p>
                {bestSeller.unitsSold.toLocaleString("en-US")} units sold ·{" "}
                {formatMoney(bestSeller.revenue)} in revenue
              </p>
            </CardContent>
          )}
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Sales by product</CardTitle>
          <CardDescription>Ranked by units sold this week</CardDescription>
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
              {[...PRODUCT_SALES]
                .sort((a, b) => b.unitsSold - a.unitsSold)
                .map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">
                      {product.name}
                      {product.id === bestSeller?.id && (
                        <Badge variant="info" className="ml-2">
                          Best seller
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {product.unitsSold.toLocaleString("en-US")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatMoney(product.revenue)}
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
