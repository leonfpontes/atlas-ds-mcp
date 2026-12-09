import { ArrowDownRight, ArrowUpRight, Download, Minus, Trophy, TriangleAlert } from "lucide-react"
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
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const STORE_NAME = "Fernhill Market"
const WEEK_START = "2026-11-30"
const WEEK_END = "2026-12-06"
const PREVIOUS_WEEK_START = "2026-11-23"
const PREVIOUS_WEEK_END = "2026-11-29"

const REVENUE_THIS_WEEK = 18420.5
const REVENUE_LAST_WEEK = 16975.0

const PRODUCTS = [
  { sku: "FH-1001", name: "Fernhill Sourdough Loaf", unitsSold: 412, revenue: 2884.0 },
  { sku: "FH-2033", name: "Free-range Eggs, 12 pack", unitsSold: 356, revenue: 2492.0 },
  { sku: "FH-1417", name: "Oat Milk, 1 L", unitsSold: 298, revenue: 1341.0 },
  { sku: "FH-3090", name: "Seasonal Apple Crate", unitsSold: 187, revenue: 1683.0 },
  { sku: "FH-4120", name: "Cold-pressed Orange Juice", unitsSold: 164, revenue: 1148.0 },
]

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
})
const dateLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })

function formatDay(iso: string) {
  return dateLabel.format(new Date(`${iso}T00:00:00`))
}

function escapeCsv(value: string | number) {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function buildCsv() {
  const header = ["Store", "Week start", "Week end", "Revenue this week", "Revenue last week", "Change vs last week"]
  const change = (REVENUE_THIS_WEEK - REVENUE_LAST_WEEK) / REVENUE_LAST_WEEK
  const summary = [
    STORE_NAME,
    WEEK_START,
    WEEK_END,
    REVENUE_THIS_WEEK.toFixed(2),
    REVENUE_LAST_WEEK.toFixed(2),
    (change * 100).toFixed(1) + "%",
  ]
  const productHeader = ["SKU", "Product", "Units sold", "Revenue"]
  const productRows = PRODUCTS.map((product) => [
    product.sku,
    product.name,
    product.unitsSold,
    product.revenue.toFixed(2),
  ])

  return [
    header,
    summary,
    [],
    productHeader,
    ...productRows,
  ]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n")
}

export default function WeeklyReportCard() {
  const change = (REVENUE_THIS_WEEK - REVENUE_LAST_WEEK) / REVENUE_LAST_WEEK
  const direction = change > 0 ? "up" : change < 0 ? "down" : "flat"

  const bestSeller = PRODUCTS.reduce((best, product) =>
    product.unitsSold > best.unitsSold ? product : best
  )
  const rankedProducts = [...PRODUCTS].sort((a, b) => b.unitsSold - a.unitsSold)

  function downloadCsv() {
    const blob = new Blob([buildCsv()], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `fernhill-market-weekly-report-${WEEK_END}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success("Report downloaded")
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
          <h1 className="text-2xl font-semibold">Weekly report card</h1>
          <p className="text-sm text-muted-foreground">
            {formatDay(WEEK_START)} – {formatDay(WEEK_END)}, compared with{" "}
            {formatDay(PREVIOUS_WEEK_START)} – {formatDay(PREVIOUS_WEEK_END)}
          </p>
        </div>
        <Button onClick={downloadCsv}>
          <Download />
          Download CSV
        </Button>
      </header>

      <Badge variant="warning" className="w-fit">
        <TriangleAlert />
        Example data
      </Badge>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>Total sales this week</CardDescription>
            <CardAction>
              {direction === "up" && (
                <Badge variant="success">
                  <ArrowUpRight />
                  Up vs last week
                </Badge>
              )}
              {direction === "down" && (
                <Badge variant="destructive">
                  <ArrowDownRight />
                  Down vs last week
                </Badge>
              )}
              {direction === "flat" && (
                <Badge variant="info">
                  <Minus />
                  No change
                </Badge>
              )}
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-3xl font-semibold tabular-nums">
              {currency.format(REVENUE_THIS_WEEK)}
            </p>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex flex-col gap-1">
                <dt className="text-muted-foreground">Last week</dt>
                <dd className="font-medium tabular-nums">{currency.format(REVENUE_LAST_WEEK)}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-muted-foreground">Change</dt>
                <dd
                  className={
                    direction === "up"
                      ? "font-medium tabular-nums text-success"
                      : direction === "down"
                        ? "font-medium tabular-nums text-destructive"
                        : "font-medium tabular-nums"
                  }
                >
                  {percent.format(change)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Best-selling product</CardTitle>
            <CardDescription>Most units sold this week</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Trophy className="text-info" aria-hidden="true" />
              <p className="text-xl font-semibold">{bestSeller.name}</p>
            </div>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex flex-col gap-1">
                <dt className="text-muted-foreground">Units sold</dt>
                <dd className="font-medium tabular-nums">{bestSeller.unitsSold.toLocaleString("en-US")}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-muted-foreground">Revenue</dt>
                <dd className="font-medium tabular-nums">{currency.format(bestSeller.revenue)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All products</CardTitle>
          <CardDescription>Ranked by units sold this week</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="text-right">Units sold</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rankedProducts.map((product) => (
                <TableRow key={product.sku}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{product.name}</span>
                      {product.sku === bestSeller.sku && (
                        <Badge variant="info">
                          <Trophy />
                          Best seller
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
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
    </div>
  )
}
