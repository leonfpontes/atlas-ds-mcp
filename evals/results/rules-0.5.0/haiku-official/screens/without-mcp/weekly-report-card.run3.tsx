import { useCallback, useMemo } from "react"
import { Download, Trophy, TrendingDown, TrendingUp } from "lucide-react"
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
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const STORE_NAME = "Fernhill Market"
const REPORT_WEEK_LABEL = "Mar 9 – Mar 15, 2025"
const REPORT_END_DATE = "2025-03-15"

const REVENUE = {
  thisWeek: 18450.75,
  lastWeek: 16980.2,
}

const ORDERS = {
  thisWeek: 642,
  lastWeek: 597,
}

const PRODUCTS = [
  { id: "p-101", name: "Organic Free-Range Eggs (12)", unitsSold: 318, revenue: 3816.0 },
  { id: "p-214", name: "Sourdough Loaf", unitsSold: 201, revenue: 2613.0 },
  { id: "p-087", name: "Oat Milk 1L", unitsSold: 176, revenue: 1232.0 },
  { id: "p-052", name: "Seasonal Strawberries 500g", unitsSold: 142, revenue: 994.0 },
  { id: "p-330", name: "Cold Brew Concentrate", unitsSold: 94, revenue: 1786.0 },
]

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
})

const numberFormatter = new Intl.NumberFormat("en-US")

function percentChange(current: number, previous: number): number {
  if (previous === 0) return 0
  return (current - previous) / previous
}

function escapeCsvCell(value: string | number): string {
  const text = String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function buildCsv(rows: (string | number)[][]): string {
  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n")
}

function ChangeIndicator({ change }: { change: number }) {
  const isUp = change >= 0
  const Icon = isUp ? TrendingUp : TrendingDown

  return (
    <Badge
      variant="outline"
      className={
        isUp
          ? "gap-1 border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
          : "gap-1 border-red-500/40 text-red-600 dark:text-red-400"
      }
    >
      <Icon className="size-3" aria-hidden="true" />
      {percentFormatter.format(change)} vs last week
    </Badge>
  )
}

export default function WeeklyReportCard() {
  const revenueChange = useMemo(
    () => percentChange(REVENUE.thisWeek, REVENUE.lastWeek),
    []
  )

  const ordersChange = useMemo(
    () => percentChange(ORDERS.thisWeek, ORDERS.lastWeek),
    []
  )

  const rankedProducts = useMemo(
    () => [...PRODUCTS].sort((a, b) => b.unitsSold - a.unitsSold),
    []
  )

  const bestSeller = rankedProducts[0]

  const handleDownloadCsv = useCallback(() => {
    const rows: (string | number)[][] = [
      [`${STORE_NAME} Weekly Report`],
      ["Week", REPORT_WEEK_LABEL],
      [],
      ["Metric", "This week", "Last week", "Change"],
      [
        "Revenue (USD)",
        REVENUE.thisWeek.toFixed(2),
        REVENUE.lastWeek.toFixed(2),
        percentFormatter.format(revenueChange),
      ],
      [
        "Orders",
        ORDERS.thisWeek,
        ORDERS.lastWeek,
        percentFormatter.format(ordersChange),
      ],
      [],
      ["Product", "Units sold", "Revenue (USD)"],
      ...rankedProducts.map((product) => [
        product.name,
        product.unitsSold,
        product.revenue.toFixed(2),
      ]),
    ]

    const csv = buildCsv(rows)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")

    link.href = url
    link.download = `fernhill-market-weekly-report-${REPORT_END_DATE}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)

    toast.success("Report downloaded", {
      description: `Saved as CSV for ${REPORT_WEEK_LABEL}.`,
    })
  }, [rankedProducts, revenueChange, ordersChange])

  return (
    <main className="mx-auto w-full max-w-4xl p-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <CardTitle className="text-xl">Weekly report card</CardTitle>
            <CardDescription>
              {STORE_NAME} · {REPORT_WEEK_LABEL}
            </CardDescription>
          </div>
          <Button onClick={handleDownloadCsv} variant="outline">
            <Download className="size-4" aria-hidden="true" />
            Download CSV
          </Button>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <section className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">Revenue</p>
              <p className="text-3xl font-semibold tabular-nums">
                {currencyFormatter.format(REVENUE.thisWeek)}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <ChangeIndicator change={revenueChange} />
                <span>
                  Last week: {currencyFormatter.format(REVENUE.lastWeek)}
                </span>
              </div>
              <Separator className="my-2" />
              <p className="text-sm text-muted-foreground">
                Orders:{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {numberFormatter.format(ORDERS.thisWeek)}
                </span>{" "}
                ({percentFormatter.format(ordersChange)} vs last week)
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-lg border p-4">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Trophy className="size-4 text-amber-500" aria-hidden="true" />
                Best-selling product
              </p>
              <p className="text-xl font-semibold">{bestSeller.name}</p>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span>
                  <span className="font-medium text-foreground tabular-nums">
                    {numberFormatter.format(bestSeller.unitsSold)}
                  </span>{" "}
                  units sold
                </span>
                <span>
                  <span className="font-medium text-foreground tabular-nums">
                    {currencyFormatter.format(bestSeller.revenue)}
                  </span>{" "}
                  revenue
                </span>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-medium">Top products this week</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rankedProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">
                      {product.name}
                      {product.id === bestSeller.id && (
                        <Badge variant="secondary" className="ml-2">
                          Top seller
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {numberFormatter.format(product.unitsSold)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currencyFormatter.format(product.revenue)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        </CardContent>

        <CardFooter className="text-xs text-muted-foreground">
          Figures compare Monday to Sunday with the previous week. Exported CSV
          includes the summary and every product row above.
        </CardFooter>
      </Card>
    </main>
  )
}
