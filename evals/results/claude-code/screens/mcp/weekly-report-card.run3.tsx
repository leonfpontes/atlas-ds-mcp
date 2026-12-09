import { Download, FlaskConical, Minus, TrendingDown, TrendingUp, Trophy } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// Example data. Replace with the report API once it is connected.
const STORE_NAME = "Fernhill Market"
const WEEK_LABEL = "Nov 30 – Dec 6, 2026"
const WEEK_FILE_DATE = "2026-11-30"
const PREVIOUS_WEEK_LABEL = "Nov 23 – Nov 29, 2026"
const CURRENT_WEEK_REVENUE = 18420
const PREVIOUS_WEEK_REVENUE = 16905

type Product = {
  name: string
  unitsSold: number
  revenue: number
}

const PRODUCTS: Product[] = [
  { name: "Sourdough loaf", unitsSold: 212, revenue: 1060 },
  { name: "Cold brew 500 ml", unitsSold: 240, revenue: 900 },
  { name: "Oat milk 1 L", unitsSold: 186, revenue: 649.14 },
  { name: "Local honey 340 g", unitsSold: 96, revenue: 648 },
  { name: "Free-range eggs, 12 pack", unitsSold: 143, revenue: 607.75 },
]

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const signedCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  signDisplay: "exceptZero",
})
const signedPercent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
})
const sharePercent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

function escapeCsvCell(value: string | number): string {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function buildCsv(rows: (string | number)[][]): string {
  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n")
}

export default function WeeklyReportCard() {
  const change = CURRENT_WEEK_REVENUE - PREVIOUS_WEEK_REVENUE
  const changeRatio = change / PREVIOUS_WEEK_REVENUE

  const trend =
    change > 0
      ? { icon: TrendingUp, className: "text-success" }
      : change < 0
        ? { icon: TrendingDown, className: "text-destructive" }
        : { icon: Minus, className: "text-muted-foreground" }
  const TrendIcon = trend.icon

  const rankedProducts = [...PRODUCTS].sort((a, b) => b.revenue - a.revenue)
  const bestSeller = rankedProducts[0]

  function downloadCsv() {
    try {
      const rows: (string | number)[][] = [
        [`${STORE_NAME} weekly report`, WEEK_LABEL],
        [],
        ["Revenue summary"],
        ["Measure", "This week (USD)", "Last week (USD)", "Change (USD)", "Change (%)"],
        [
          "Revenue",
          CURRENT_WEEK_REVENUE.toFixed(2),
          PREVIOUS_WEEK_REVENUE.toFixed(2),
          change.toFixed(2),
          (changeRatio * 100).toFixed(1),
        ],
        [],
        ["Products ranked by revenue"],
        ["Product", "Units sold", "Revenue (USD)", "Share of revenue (%)"],
        ...rankedProducts.map((product) => [
          product.name,
          product.unitsSold,
          product.revenue.toFixed(2),
          ((product.revenue / CURRENT_WEEK_REVENUE) * 100).toFixed(1),
        ]),
      ]

      const blob = new Blob([buildCsv(rows)], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `fernhill-market-weekly-report-${WEEK_FILE_DATE}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)

      toast.success("CSV downloaded")
    } catch {
      toast.error("The CSV could not be created. Try again.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Weekly report card</h1>
            <Badge variant="warning">
              <FlaskConical />
              Example data
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {STORE_NAME} · {WEEK_LABEL}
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
            <CardTitle>Revenue</CardTitle>
            <CardDescription>This week against last week</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-3xl font-semibold tabular-nums text-foreground">
              {currency.format(CURRENT_WEEK_REVENUE)}
            </p>
            <p className={`flex items-start gap-2 text-sm ${trend.className}`}>
              <TrendIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>
                {signedCurrency.format(change)} ({signedPercent.format(changeRatio)}) compared with{" "}
                {currency.format(PREVIOUS_WEEK_REVENUE)} for {PREVIOUS_WEEK_LABEL}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Best-selling product</CardTitle>
            <CardDescription>Highest revenue this week</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-xl font-semibold text-foreground">{bestSeller.name}</p>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Trophy aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <span>
                {bestSeller.unitsSold} units sold · {currency.format(bestSeller.revenue)} revenue
              </span>
            </p>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Products this week</CardTitle>
          <CardDescription>Ranked by revenue</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Units sold</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Share of revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rankedProducts.map((product, index) => (
                <TableRow key={product.name}>
                  <TableCell className="font-medium">
                    <span className="flex flex-wrap items-center gap-2">
                      {product.name}
                      {index === 0 && (
                        <Badge variant="info">
                          <Trophy />
                          Best seller
                        </Badge>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{product.unitsSold}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {currency.format(product.revenue)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {sharePercent.format(product.revenue / CURRENT_WEEK_REVENUE)}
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
