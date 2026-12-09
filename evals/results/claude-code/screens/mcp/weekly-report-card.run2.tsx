import { ArrowDownRight, ArrowUpRight, Download, Trophy, TriangleAlert } from "lucide-react"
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

// Example data: replace with the weekly report API once it is connected.
const STORE_NAME = "Fernhill Market"
const REPORT_WEEK_LABEL = "Nov 30 – Dec 6, 2026"
const REPORT_WEEK_FILE_DATE = "2026-12-06"
const PREVIOUS_WEEK_LABEL = "Nov 23 – 29, 2026"

const REVENUE = {
  thisWeek: 12840.5,
  lastWeek: 11207.25,
}

const PRODUCTS = [
  { sku: "FM-1001", name: "Sourdough loaf", unitsSold: 412, revenue: 2884.0 },
  { sku: "FM-1002", name: "Oat milk, 1 L", unitsSold: 538, revenue: 1883.0 },
  { sku: "FM-1003", name: "Free-range eggs, 12", unitsSold: 296, revenue: 2368.0 },
  { sku: "FM-1004", name: "Cold brew, 500 ml", unitsSold: 671, revenue: 3355.0 },
  { sku: "FM-1005", name: "Seasonal apples, 1 kg", unitsSold: 244, revenue: 1220.0 },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
})

function escapeCsv(value: string | number): string {
  const text = String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function buildCsv(
  bestSeller: (typeof PRODUCTS)[number],
  change: number,
): string {
  const summary: (string | number)[][] = [
    [STORE_NAME, "Weekly report card"],
    ["Week", REPORT_WEEK_LABEL],
    ["Revenue this week (USD)", REVENUE.thisWeek.toFixed(2)],
    [`Revenue ${PREVIOUS_WEEK_LABEL} (USD)`, REVENUE.lastWeek.toFixed(2)],
    ["Change vs last week (%)", (change * 100).toFixed(1)],
    ["Best-selling product", bestSeller.name],
    [],
    ["SKU", "Product", "Units sold", "Revenue (USD)"],
    ...PRODUCTS.map((product) => [
      product.sku,
      product.name,
      product.unitsSold,
      product.revenue.toFixed(2),
    ]),
  ]

  return summary.map((row) => row.map(escapeCsv).join(",")).join("\r\n") + "\r\n"
}

export default function WeeklyReportCard() {
  const change = (REVENUE.thisWeek - REVENUE.lastWeek) / REVENUE.lastWeek
  const isUp = change >= 0

  const bestSeller = PRODUCTS.reduce((best, product) =>
    product.revenue > best.revenue ? product : best,
  )

  function handleDownloadCsv() {
    try {
      const csv = buildCsv(bestSeller, change)
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `fernhill-market-weekly-report-${REPORT_WEEK_FILE_DATE}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      toast.success("Weekly report downloaded")
    } catch {
      toast.error("The report could not be downloaded. Try again.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[length:var(--text-28)] font-semibold">
            Weekly report card
          </h1>
          <Badge variant="warning">
            <TriangleAlert />
            Example data
          </Badge>
        </div>
        <p className="text-[length:var(--text-14)] text-muted-foreground">
          {STORE_NAME} · {REPORT_WEEK_LABEL}
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Revenue</CardTitle>
          <CardDescription>
            This week compared with {PREVIOUS_WEEK_LABEL}
          </CardDescription>
          <CardAction>
            <Badge variant={isUp ? "success" : "destructive"}>
              {isUp ? <ArrowUpRight /> : <ArrowDownRight />}
              {isUp ? "Up" : "Down"} {percent.format(change)}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <span className="text-[length:var(--text-13)] text-muted-foreground">
              This week
            </span>
            <span className="text-[length:var(--text-28)] font-semibold">
              {currency.format(REVENUE.thisWeek)}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[length:var(--text-13)] text-muted-foreground">
              Last week
            </span>
            <span className="text-[length:var(--text-28)] font-semibold text-muted-foreground">
              {currency.format(REVENUE.lastWeek)}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Best-selling product</CardTitle>
          <CardDescription>Highest revenue this week</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <Trophy className="mt-1 size-5 shrink-0 text-warning" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <span className="text-[length:var(--text-20)] font-semibold">
                {bestSeller.name}
              </span>
              <span className="text-[length:var(--text-13)] text-muted-foreground">
                {bestSeller.sku} · {bestSeller.unitsSold.toLocaleString("en-US")} units ·{" "}
                {currency.format(bestSeller.revenue)}
              </span>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Units sold</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PRODUCTS.map((product) => (
                <TableRow key={product.sku}>
                  <TableCell>{product.name}</TableCell>
                  <TableCell className="text-right">
                    {product.unitsSold.toLocaleString("en-US")}
                  </TableCell>
                  <TableCell className="text-right">
                    {currency.format(product.revenue)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleDownloadCsv}>
          <Download />
          Download CSV
        </Button>
      </div>
    </main>
  )
}
