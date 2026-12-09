import { CalendarClock, CircleCheck, CircleSlash, Plus, Tag } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type PromotionStatus = "active" | "scheduled" | "ended"

type Promotion = {
  id: string
  name: string
  discount: string
  startsOn: string
  endsOn: string
  status: PromotionStatus
}

const PROMOTIONS: Promotion[] = [
  {
    id: "promo-1042",
    name: "Winter produce week",
    discount: "15% off",
    startsOn: "2026-12-01",
    endsOn: "2026-12-14",
    status: "active",
  },
  {
    id: "promo-1043",
    name: "Loyalty members: bakery",
    discount: "2.00 off",
    startsOn: "2026-11-25",
    endsOn: "2026-12-31",
    status: "active",
  },
  {
    id: "promo-1047",
    name: "Christmas hamper bundle",
    discount: "20% off",
    startsOn: "2026-12-15",
    endsOn: "2026-12-26",
    status: "scheduled",
  },
  {
    id: "promo-1050",
    name: "New year wine tasting",
    discount: "10% off",
    startsOn: "2027-01-02",
    endsOn: "2027-01-10",
    status: "scheduled",
  },
  {
    id: "promo-1031",
    name: "Black Friday essentials",
    discount: "25% off",
    startsOn: "2026-11-27",
    endsOn: "2026-11-30",
    status: "ended",
  },
  {
    id: "promo-1036",
    name: "Autumn organic range",
    discount: "5.00 off",
    startsOn: "2026-10-05",
    endsOn: "2026-10-31",
    status: "ended",
  },
]

const STATUS_BADGE: Record<
  PromotionStatus,
  {
    label: string
    variant: "success" | "info" | "secondary"
    icon: typeof CircleCheck
  }
> = {
  active: { label: "Active", variant: "success", icon: CircleCheck },
  scheduled: { label: "Scheduled", variant: "info", icon: CalendarClock },
  ended: { label: "Ended", variant: "secondary", icon: CircleSlash },
}

const TAB_ORDER: PromotionStatus[] = ["active", "scheduled", "ended"]

const EMPTY_LABEL: Record<PromotionStatus, string> = {
  active: "No promotions are running right now.",
  scheduled: "No promotions are scheduled.",
  ended: "No promotions have ended yet.",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

function formatDate(isoDate: string) {
  return dateFormatter.format(new Date(isoDate))
}

function PromotionTable({
  promotions,
  status,
}: {
  promotions: Promotion[]
  status: PromotionStatus
}) {
  return (
    <Card className="overflow-hidden py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Promotion</TableHead>
            <TableHead className="text-right">Discount</TableHead>
            <TableHead>Starts</TableHead>
            <TableHead>Ends</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {promotions.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="py-8 text-center text-muted-foreground"
              >
                {EMPTY_LABEL[status]}
              </TableCell>
            </TableRow>
          ) : (
            promotions.map((promotion) => {
              const badge = STATUS_BADGE[promotion.status]
              const StatusIcon = badge.icon
              return (
                <TableRow key={promotion.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Tag className="size-4 text-muted-foreground" />
                      <span className="font-medium text-foreground">
                        {promotion.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {promotion.discount}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {formatDate(promotion.startsOn)}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {formatDate(promotion.endsOn)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={badge.variant}>
                      <StatusIcon />
                      {badge.label}
                    </Badge>
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </Card>
  )
}

export default function PromotionsListScreen() {
  const grouped = TAB_ORDER.map((status) => ({
    status,
    promotions: PROMOTIONS.filter((promotion) => promotion.status === status),
  }))

  function handleCreatePromotion() {
    toast.info("Creating a promotion is not connected yet.")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
          <p className="text-sm text-muted-foreground">
            Discounts across Fernhill Market, grouped by status.
          </p>
        </div>
        <Button onClick={handleCreatePromotion}>
          <Plus />
          Create promotion
        </Button>
      </header>

      <Tabs defaultValue="active">
        <TabsList>
          {grouped.map(({ status, promotions }) => (
            <TabsTrigger key={status} value={status}>
              {STATUS_BADGE[status].label} ({promotions.length})
            </TabsTrigger>
          ))}
        </TabsList>

        {grouped.map(({ status, promotions }) => (
          <TabsContent key={status} value={status} className="mt-4">
            <PromotionTable promotions={promotions} status={status} />
          </TabsContent>
        ))}
      </Tabs>
    </main>
  )
}
