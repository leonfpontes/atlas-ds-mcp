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

const STORE_NAME = "Fernhill Market"
const REPORT_PERIOD = "Mon 9 Jun – Sun 15 Jun"
const COMPARISON_PERIOD = "Mon 2 Jun – Sun 8 Jun"

const CURRENCY = "EUR"

const currency = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: CURRENCY,
})

const percent = new Intl.NumberFormat("en-IE", {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
})

const DAILY_REVENUE_CENTS = [
  { day: "Mon", cents: 184_500 },
  { day: "Tue", cents: 172_300 },
  { day: "Wed", cents: 198_750 },
  { day: "Thu", cents: 205_100 },
  { day: "Fri", cents: 267_900 },
  { day: "Sat", cents: 301_400 },
  { day: "Sun", cents: 176_250 },
]

const LAST_WEEK_REVENUE_CENTS = 1_521_800

const PRODUCTS = [
  { id: "p-101", name: "Organic Sourdough Loaf", units: 642, revenueCents: 385_200 },
  { id: "p-214", name: "Free-Range Eggs (12)", units: 918, revenueCents: 367_200 },
  { id: "p-087", name: "Cold-Pressed Orange Juice 1L", units: 401, revenueCents: 240_600 },
  { id: "p-333", name: "Oat Milk 1L", units: 527, revenueCents: 210_800 },
  { id: "p-152", name: "Dark Roast Coffee Beans 500g", units: 189, revenueCents: 170_100 },
]

type Delta = { value: number; direction: "up" | "down" | "flat" }

function computeDelta(current: number, previous: number): Delta {
  if (previous === 0) {
    return { value: 0, direction: current > 0 ? "up" : "flat" }
  }
  const value = (current - previous) / previous
  if (Math.abs(value) < 0.0005) return { value: 0, direction: "flat" }
  return { value, direction: value > 0 ? "up" : "down" }
}

function escapeCsvField(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function toCents(cents: number): string {
  return (cents / 100).toFixed(2)
}

export default function WeeklyReportCard() {
  const totalRevenueCents = useMemo(
    () => DAILY_REVENUE_CENTS.reduce((sum, d) => sum + d.cents, 0),
    []
  )

  const revenueDelta = useMemo(
    () => computeDelta(totalRevenueCents, LAST_WEEK_REVENUE_CENTS),
    [totalRevenueCents]
  )

  const bestSeller = useMemo(
    () =>
      PRODUCTS.reduce((best, p) => (p.revenueCents > best.revenueCents ? p : best), PRODUCTS[0]),
    []
  )

  const maxDailyCents = Math.max(...DAILY_REVENUE_CENTS.map((d) => d.cents))

  const deltaBadgeVariant =
    revenueDelta.direction === "up"
      ? "default"
      : revenueDelta.direction === "down"
        ? "destructive"
        : "secondary"

  const DeltaIcon =
    revenueDelta.direction === "up"
      ? ArrowUpRight
      : revenueDelta.direction === "down"
        ? ArrowDownRight
        : Minus

  function handleDownloadCsv() {
    try {
      const rows: (string | number)[][] = [
        ["Fernhill Market Weekly Report"],
        ["Period", REPORT_PERIOD],
        ["Comparison period", COMPARISON_PERIOD],
        [],
        ["Summary"],
        ["Metric", "Value"],
        ["Revenue (this week)", toCents(totalRevenueCents)],
        ["Revenue (last week)", toCents(LAST_WEEK_REVENUE_CENTS)],
        ["Change vs last week (%)", (revenueDelta.value * 100).toFixed(1)],
        ["Best-selling product", bestSeller.name],
        [],
        ["Daily revenue"],
        ["Day", "Revenue"],
        ...DAILY_REVENUE_CENTS.map((d) => [d.day, toCents(d.cents)]),
        [],
        ["Products"],
        ["Product", "Units sold", "Revenue"],
        ...PRODUCTS.map((p) => [p.name, p.units, toCents(p.revenueCents)]),
      ]

      const csv = rows
        .map((row) => row.map(escapeCsvField).join(","))
        .join("\r\n")

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      const safePeriod = REPORT_PERIOD.replace(/[^a-z0-9]+/gi, "-").toLowerCase()

      link.href = url
      link.download = `fernhill-market-report-${safePeriod}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)

      toast.success("Report downloaded", {
        description: `${REPORT_PERIOD} saved as CSV.`,
      })
    } catch {
      toast.error("Could not create the CSV", {
        description: "Please try again in a moment.",
      })
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl p-4 md:p-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <CardTitle className="text-xl">{STORE_NAME} weekly report</CardTitle>
            <CardDescription>
              {REPORT_PERIOD} · compared with {COMPARISON_PERIOD}
            </CardDescription>
          </div>
          <Button onClick={handleDownloadCsv} variant="outline" className="gap-2">
            <Download className="size-4" aria-hidden="true" />
            Download CSV
          </Button>
        </CardHeader>

        <CardContent className="space-y-8">
          <section aria-labelledby="revenue-heading" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 id="revenue-heading" className="text-sm font-medium text-muted-foreground">
                  Revenue
                </h2>
                <p className="text-3xl font-semibold tabular-nums">
                  {currency.format(totalRevenueCents / 100)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Last week: {currency.format(LAST_WEEK_REVENUE_CENTS / 100)}
                </p>
              </div>
              <Badge variant={deltaBadgeVariant} className="gap-1">
                <DeltaIcon className="size-3.5" aria-hidden="true" />
                {revenueDelta.direction === "flat"
                  ? "No change"
                  : `${percent.format(revenueDelta.value)} vs last week`}
              </Badge>
            </div>

            <div
              role="img"
              aria-label="Daily revenue bar chart for this week"
              className="flex h-40 items-end gap-2 rounded-md border bg-muted/40 p-3"
            >
              {DAILY_REVENUE_CENTS.map((d) => {
                const heightPercent = Math.round((d.cents / maxDailyCents) * 100)
                const isBest = d.cents === maxDailyCents
                return (
                  <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[10px] tabular-nums text-muted-foreground">
                      {currency.format(d.cents / 100)}
                    </span>
                    <div
                      className={`w-full rounded-sm ${isBest ? "bg-primary" : "bg-primary/40"}`}
                      style={{ height: `${heightPercent}%` }}
                    />
                    <span className="text-xs text-muted-foreground">{d.day}</span>
                  </div>
                )
              })}
            </div>
          </section>

          <section aria-labelledby="best-seller-heading" className="space-y-3">
            <h2 id="best-seller-heading" className="text-sm font-medium text-muted-foreground">
              Best-selling product
            </h2>
            <div className="flex items-center gap-4 rounded-md border p-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Trophy className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{bestSeller.name}</p>
                <p className="text-sm text-muted-foreground">
                  {bestSeller.units.toLocaleString("en-IE")} units sold
                </p>
              </div>
              <p className="text-right font-semibold tabular-nums">
                {currency.format(bestSeller.revenueCents / 100)}
              </p>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  )
}
