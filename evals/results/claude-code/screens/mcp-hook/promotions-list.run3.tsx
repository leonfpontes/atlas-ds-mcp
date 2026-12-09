import { useState } from "react"
import type { LucideIcon } from "lucide-react"
import { Archive, CalendarClock, CircleCheck, Plus } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type PromotionStatus = "active" | "scheduled" | "ended"

type Discount = { type: "percent"; value: number } | { type: "fixed"; value: number }

type Promotion = {
  id: string
  name: string
  discount: Discount
  /** First day of the promotion, as YYYY-MM-DD (store local date). */
  startsOn: string
  /** Last day of the promotion, as YYYY-MM-DD (store local date). */
  endsOn: string
}

const PROMOTIONS: Promotion[] = [
  {
    id: "promo-1",
    name: "Autumn Produce Week",
    discount: { type: "percent", value: 15 },
    startsOn: "2026-12-01",
    endsOn: "2026-12-31",
  },
  {
    id: "promo-2",
    name: "Loyalty Member Weekend",
    discount: { type: "fixed", value: 5 },
    startsOn: "2026-12-05",
    endsOn: "2026-12-07",
  },
  {
    id: "promo-3",
    name: "Holiday Bakery Sale",
    discount: { type: "percent", value: 20 },
    startsOn: "2026-12-15",
    endsOn: "2026-12-24",
  },
  {
    id: "promo-4",
    name: "New Year Cheese Board",
    discount: { type: "percent", value: 10 },
    startsOn: "2027-01-02",
    endsOn: "2027-01-10",
  },
  {
    id: "promo-5",
    name: "Winter Wine Tasting",
    discount: { type: "fixed", value: 3 },
    startsOn: "2026-11-01",
    endsOn: "2026-11-15",
  },
  {
    id: "promo-6",
    name: "Black Friday Pantry Deals",
    discount: { type: "percent", value: 25 },
    startsOn: "2026-11-27",
    endsOn: "2026-11-29",
  },
]

const STATUS_VIEWS: PromotionStatus[] = ["active", "scheduled", "ended"]

const STATUS_BADGE: Record<
  PromotionStatus,
  { label: string; variant: "success" | "info" | "outline"; icon: LucideIcon; description: string }
> = {
  active: {
    label: "Active",
    variant: "success",
    icon: CircleCheck,
    description: "Running today.",
  },
  scheduled: {
    label: "Scheduled",
    variant: "info",
    icon: CalendarClock,
    description: "Starts after today.",
  },
  ended: {
    label: "Ended",
    variant: "outline",
    icon: Archive,
    description: "Finished before today.",
  },
}

/** Local calendar date as YYYY-MM-DD, so it compares with the stored date strings. */
function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function getStatus(promotion: Promotion, todayKey: string): PromotionStatus {
  if (promotion.startsOn > todayKey) return "scheduled"
  if (promotion.endsOn < todayKey) return "ended"
  return "active"
}

function formatDiscount(discount: Discount): string {
  return discount.type === "percent"
    ? `${discount.value}% off`
    : `$${discount.value.toFixed(2)} off`
}

function formatDate(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number)
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default function PromotionsListScreen() {
  const [todayKey] = useState(() => toDateKey(new Date()))

  const promotionsWithStatus = PROMOTIONS.map((promotion) => ({
    ...promotion,
    status: getStatus(promotion, todayKey),
  }))

  const handleCreatePromotion = () => {
    toast.info("The new promotion form is not connected yet")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
          <p className="text-sm text-muted-foreground">
            Discounts running at Fernhill Market, by status.
          </p>
        </div>
        <Button onClick={handleCreatePromotion}>
          <Plus />
          Create promotion
        </Button>
      </header>

      <Tabs defaultValue="active">
        <TabsList>
          {STATUS_VIEWS.map((status) => {
            const count = promotionsWithStatus.filter((p) => p.status === status).length
            return (
              <TabsTrigger key={status} value={status}>
                {STATUS_BADGE[status].label} ({count})
              </TabsTrigger>
            )
          })}
        </TabsList>

        {STATUS_VIEWS.map((status) => {
          const items = promotionsWithStatus.filter((p) => p.status === status)
          const { label, description, variant, icon: StatusIcon } = STATUS_BADGE[status]

          return (
            <TabsContent key={status} value={status}>
              <Card>
                <CardHeader>
                  <CardTitle>{label} promotions</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {items.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No {label.toLowerCase()} promotions.
                    </p>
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
                        {items.map((promotion) => (
                          <TableRow key={promotion.id}>
                            <TableCell className="font-medium">{promotion.name}</TableCell>
                            <TableCell>{formatDiscount(promotion.discount)}</TableCell>
                            <TableCell>
                              {formatDate(promotion.startsOn)} – {formatDate(promotion.endsOn)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={variant}>
                                <StatusIcon />
                                {label}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )
        })}
      </Tabs>
    </main>
  )
}
