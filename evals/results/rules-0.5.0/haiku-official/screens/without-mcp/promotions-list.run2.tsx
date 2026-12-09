import { useMemo } from "react"
import { CalendarDays, Percent, Plus, Users } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type PromotionStatus = "active" | "scheduled" | "ended"

type Promotion = {
  id: string
  name: string
  description: string
  discount: string
  startsOn: string
  endsOn: string
  status: PromotionStatus
  redemptions: number
}

const PROMOTIONS: Promotion[] = [
  {
    id: "promo-001",
    name: "Spring Pantry Sale",
    description: "Storecupboard staples across dry goods, tinned food and baking.",
    discount: "15% off",
    startsOn: "2025-03-01",
    endsOn: "2025-03-31",
    status: "active",
    redemptions: 1284,
  },
  {
    id: "promo-002",
    name: "Fresh Produce Week",
    description: "Seasonal fruit and vegetables, weighed and priced at the counter.",
    discount: "2 for 1",
    startsOn: "2025-03-10",
    endsOn: "2025-03-16",
    status: "active",
    redemptions: 642,
  },
  {
    id: "promo-003",
    name: "Loyalty Member Double Points",
    description: "Earn double loyalty points on every purchase over £20.",
    discount: "2x points",
    startsOn: "2025-03-20",
    endsOn: "2025-04-05",
    status: "scheduled",
    redemptions: 0,
  },
  {
    id: "promo-004",
    name: "Easter Hamper Offer",
    description: "Pre-built Easter hampers at a reduced bundle price.",
    discount: "£5 off",
    startsOn: "2025-04-10",
    endsOn: "2025-04-21",
    status: "scheduled",
    redemptions: 0,
  },
  {
    id: "promo-005",
    name: "Winter Warmers",
    description: "Soups, stews and hot drinks across the chilled and ambient aisles.",
    discount: "20% off",
    startsOn: "2025-01-06",
    endsOn: "2025-02-28",
    status: "ended",
    redemptions: 2031,
  },
  {
    id: "promo-006",
    name: "Back to School Lunchbox",
    description: "Snacks and lunchbox essentials bundled for families.",
    discount: "Buy 3, save £2",
    startsOn: "2024-09-01",
    endsOn: "2024-09-15",
    status: "ended",
    redemptions: 877,
  },
]

const STATUS_META: Record<
  PromotionStatus,
  { label: string; variant: "default" | "secondary" | "outline" }
> = {
  active: { label: "Active", variant: "default" },
  scheduled: { label: "Scheduled", variant: "secondary" },
  ended: { label: "Ended", variant: "outline" },
}

const TAB_ORDER: PromotionStatus[] = ["active", "scheduled", "ended"]

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

function formatDate(iso: string) {
  return dateFormatter.format(new Date(`${iso}T00:00:00`))
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-GB").format(value)
}

function PromotionCard({ promotion }: { promotion: Promotion }) {
  const meta = STATUS_META[promotion.status]

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle className="text-base">{promotion.name}</CardTitle>
          <p className="text-sm text-muted-foreground">{promotion.description}</p>
        </div>
        <Badge variant={meta.variant}>{meta.label}</Badge>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Percent className="size-4 text-muted-foreground" aria-hidden="true" />
          {promotion.discount}
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
          {formatDate(promotion.startsOn)} – {formatDate(promotion.endsOn)}
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Users className="size-4" aria-hidden="true" />
          {promotion.status === "scheduled"
            ? "Not started"
            : `${formatCount(promotion.redemptions)} redemptions`}
        </span>
      </CardContent>
    </Card>
  )
}

function EmptyState({ status }: { status: PromotionStatus }) {
  return (
    <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
      No {STATUS_META[status].label.toLowerCase()} promotions.
    </div>
  )
}

export default function PromotionsPage() {
  const grouped = useMemo(() => {
    const result: Record<PromotionStatus, Promotion[]> = {
      active: [],
      scheduled: [],
      ended: [],
    }
    for (const promotion of PROMOTIONS) {
      result[promotion.status].push(promotion)
    }
    return result
  }, [])

  function handleCreate() {
    toast.success("New promotion draft created", {
      description: "Set the discount and dates to schedule it.",
    })
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Promotions</h1>
          <p className="text-sm text-muted-foreground">
            Manage active, scheduled and past promotions for Fernhill Market.
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="size-4" aria-hidden="true" />
          New promotion
        </Button>
      </header>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          {TAB_ORDER.map((status) => (
            <TabsTrigger key={status} value={status}>
              {STATUS_META[status].label}
              <span className="ml-2 text-xs text-muted-foreground">
                {grouped[status].length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {TAB_ORDER.map((status) => (
          <TabsContent key={status} value={status} className="space-y-3">
            {grouped[status].length === 0 ? (
              <EmptyState status={status} />
            ) : (
              grouped[status].map((promotion) => (
                <PromotionCard key={promotion.id} promotion={promotion} />
              ))
            )}
          </TabsContent>
        ))}
      </Tabs>
    </main>
  )
}
