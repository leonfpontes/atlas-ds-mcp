import { Archive, CircleCheck, Clock, Plus, TriangleAlert } from "lucide-react"
import type { LucideIcon } from "lucide-react"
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

type DiscountType = "percent" | "amount"

type PromotionStatus = "active" | "scheduled" | "ended"

type Promotion = {
  id: string
  name: string
  code: string
  discountType: DiscountType
  discountValue: number
  // ISO dates (YYYY-MM-DD). Both ends are inclusive.
  startDate: string
  endDate: string
}

type StatusSection = {
  status: PromotionStatus
  title: string
  description: string
  emptyText: string
}

const PROMOTIONS: Promotion[] = [
  {
    id: "promo-1",
    name: "Autumn produce sale",
    code: "AUTUMN15",
    discountType: "percent",
    discountValue: 15,
    startDate: "2026-11-20",
    endDate: "2026-12-20",
  },
  {
    id: "promo-2",
    name: "Christmas hamper",
    code: "XMAS5",
    discountType: "amount",
    discountValue: 5,
    startDate: "2026-12-10",
    endDate: "2026-12-26",
  },
  {
    id: "promo-3",
    name: "Bakery bundle",
    code: "BAKE2",
    discountType: "amount",
    discountValue: 2,
    startDate: "2026-12-14",
    endDate: "2027-01-10",
  },
  {
    id: "promo-4",
    name: "New year, new basket",
    code: "NEWYEAR10",
    discountType: "percent",
    discountValue: 10,
    startDate: "2027-01-02",
    endDate: "2027-01-31",
  },
  {
    id: "promo-5",
    name: "Black Friday",
    code: "BF25",
    discountType: "percent",
    discountValue: 25,
    startDate: "2026-11-27",
    endDate: "2026-11-29",
  },
  {
    id: "promo-6",
    name: "Summer berries",
    code: "BERRY20",
    discountType: "percent",
    discountValue: 20,
    startDate: "2026-06-01",
    endDate: "2026-08-31",
  },
]

const SECTIONS: StatusSection[] = [
  {
    status: "active",
    title: "Active",
    description: "Running now and visible to customers.",
    emptyText: "No promotions are running right now.",
  },
  {
    status: "scheduled",
    title: "Scheduled",
    description: "Starts on a future date.",
    emptyText: "No promotions are scheduled.",
  },
  {
    status: "ended",
    title: "Ended",
    description: "Finished. Kept for reporting.",
    emptyText: "No promotions have ended yet.",
  },
]

const STATUS_BADGE: Record<
  PromotionStatus,
  { label: string; variant: "success" | "info" | "secondary"; icon: LucideIcon }
> = {
  active: { label: "Active", variant: "success", icon: CircleCheck },
  scheduled: { label: "Scheduled", variant: "info", icon: Clock },
  ended: { label: "Ended", variant: "secondary", icon: Archive },
}

const DAY_MS = 24 * 60 * 60 * 1000

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

// Parses YYYY-MM-DD as midnight UTC, so dates never shift with the local time zone.
function isoDateToUtc(isoDate: string): number {
  const [year, month, day] = isoDate.split("-").map(Number)
  return Date.UTC(year, month - 1, day)
}

function getStatus(promotion: Promotion, today: number): PromotionStatus {
  const start = isoDateToUtc(promotion.startDate)
  // The end date is inclusive, so the promotion ends at the start of the next day.
  const endExclusive = isoDateToUtc(promotion.endDate) + DAY_MS

  if (today < start) return "scheduled"
  if (today >= endExclusive) return "ended"
  return "active"
}

function formatDiscount(promotion: Promotion): string {
  if (promotion.discountType === "percent") {
    return `${promotion.discountValue}% off`
  }
  return `${currencyFormatter.format(promotion.discountValue)} off`
}

function formatDateRange(promotion: Promotion): string {
  const start = dateFormatter.format(isoDateToUtc(promotion.startDate))
  const end = dateFormatter.format(isoDateToUtc(promotion.endDate))
  return `${start} – ${end}`
}

function getTodayUtc(): number {
  const now = new Date()
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
}

export default function PromotionsListScreen() {
  const today = getTodayUtc()

  const promotionsByStatus: Record<PromotionStatus, Promotion[]> = {
    active: [],
    scheduled: [],
    ended: [],
  }
  for (const promotion of PROMOTIONS) {
    promotionsByStatus[getStatus(promotion, today)].push(promotion)
  }

  function handleCreatePromotion() {
    toast.info("The new promotion form opens here")
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
            <Badge variant="warning">
              <TriangleAlert />
              Example data
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Discounts for Fernhill Market, grouped by whether they are running,
            upcoming or finished.
          </p>
        </div>
        <Button onClick={handleCreatePromotion}>
          <Plus />
          New promotion
        </Button>
      </header>

      {SECTIONS.map((section) => {
        const items = promotionsByStatus[section.status]

        return (
          <Card key={section.status}>
            <CardHeader>
              <CardTitle>
                {section.title} ({items.length})
              </CardTitle>
              <CardDescription>{section.description}</CardDescription>
            </CardHeader>
            <CardContent>
              {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">{section.emptyText}</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Promotion</TableHead>
                      <TableHead>Discount</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((promotion) => {
                      const badge = STATUS_BADGE[section.status]
                      const StatusIcon = badge.icon

                      return (
                        <TableRow key={promotion.id}>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium text-foreground">
                                {promotion.name}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                Code {promotion.code}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>{formatDiscount(promotion)}</TableCell>
                          <TableCell>{formatDateRange(promotion)}</TableCell>
                          <TableCell>
                            <Badge variant={badge.variant}>
                              <StatusIcon />
                              {badge.label}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
