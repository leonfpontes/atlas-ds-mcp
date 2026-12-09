import { useMemo } from "react"
import { CalendarClock, CircleCheck, CircleSlash, Plus } from "lucide-react"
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
  /** First day of the promotion, as YYYY-MM-DD (market local date). */
  startDate: string
  /** Last day of the promotion, as YYYY-MM-DD (market local date). */
  endDate: string
}

// Example data. Replace with the promotions loaded from the store.
const EXAMPLE_PROMOTIONS: Promotion[] = [
  {
    id: "promo-1",
    name: "Winter pantry sale",
    discount: "15% off",
    startDate: "2026-12-01",
    endDate: "2026-12-31",
  },
  {
    id: "promo-2",
    name: "Bakery bundle",
    discount: "3 for 2",
    startDate: "2026-12-05",
    endDate: "2026-12-20",
  },
  {
    id: "promo-3",
    name: "New Year produce week",
    discount: "20% off",
    startDate: "2027-01-02",
    endDate: "2027-01-09",
  },
  {
    id: "promo-4",
    name: "Loyalty double points",
    discount: "2× points",
    startDate: "2027-02-14",
    endDate: "2027-02-16",
  },
  {
    id: "promo-5",
    name: "Harvest festival",
    discount: "10% off",
    startDate: "2026-10-01",
    endDate: "2026-10-14",
  },
  {
    id: "promo-6",
    name: "Black Friday deals",
    discount: "25% off",
    startDate: "2026-11-27",
    endDate: "2026-11-29",
  },
]

const STATUS_BADGE: Record<
  PromotionStatus,
  { label: string; variant: "success" | "info" | "secondary"; icon: typeof CircleCheck }
> = {
  active: { label: "Active", variant: "success", icon: CircleCheck },
  scheduled: { label: "Scheduled", variant: "info", icon: CalendarClock },
  ended: { label: "Ended", variant: "secondary", icon: CircleSlash },
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

function formatDate(isoDate: string): string {
  return DATE_FORMAT.format(new Date(`${isoDate}T00:00:00Z`))
}

function getTodayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function getStatus(promotion: Promotion, today: string): PromotionStatus {
  if (today < promotion.startDate) return "scheduled"
  if (today > promotion.endDate) return "ended"
  return "active"
}

function StatusBadge({ status }: { status: PromotionStatus }) {
  const { label, variant, icon: Icon } = STATUS_BADGE[status]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}

type PromotionWithStatus = Promotion & { status: PromotionStatus }

function PromotionTable({
  promotions,
  emptyMessage,
}: {
  promotions: PromotionWithStatus[]
  emptyMessage: string
}) {
  if (promotions.length === 0) {
    return (
      <p className="px-6 py-10 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </p>
    )
  }

  return (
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
        {promotions.map((promotion) => (
          <TableRow key={promotion.id}>
            <TableCell className="font-medium">{promotion.name}</TableCell>
            <TableCell>{promotion.discount}</TableCell>
            <TableCell className="text-muted-foreground">
              {formatDate(promotion.startDate)} – {formatDate(promotion.endDate)}
            </TableCell>
            <TableCell>
              <StatusBadge status={promotion.status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export default function PromotionsListScreen() {
  const today = getTodayIsoDate()

  const grouped = useMemo(() => {
    const withStatus: PromotionWithStatus[] = EXAMPLE_PROMOTIONS.map((promotion) => ({
      ...promotion,
      status: getStatus(promotion, today),
    }))
    const byStatus = (status: PromotionStatus) =>
      withStatus
        .filter((promotion) => promotion.status === status)
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
    return {
      active: byStatus("active"),
      scheduled: byStatus("scheduled"),
      ended: byStatus("ended").reverse(),
    }
  }, [today])

  const handleCreatePromotion = () => {
    toast.info("New promotion form opens here")
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
            <Badge variant="warning">Example data</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Discounts running now, coming up, and already finished at Fernhill Market.
          </p>
        </div>
        <Button onClick={handleCreatePromotion}>
          <Plus aria-hidden="true" />
          New promotion
        </Button>
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Active ({grouped.active.length})</TabsTrigger>
          <TabsTrigger value="scheduled">
            Scheduled ({grouped.scheduled.length})
          </TabsTrigger>
          <TabsTrigger value="ended">Ended ({grouped.ended.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <Card className="overflow-hidden p-0">
            <PromotionTable
              promotions={grouped.active}
              emptyMessage="No promotions are running today."
            />
          </Card>
        </TabsContent>

        <TabsContent value="scheduled">
          <Card className="overflow-hidden p-0">
            <PromotionTable
              promotions={grouped.scheduled}
              emptyMessage="No promotions are scheduled yet."
            />
          </Card>
        </TabsContent>

        <TabsContent value="ended">
          <Card className="overflow-hidden p-0">
            <PromotionTable
              promotions={grouped.ended}
              emptyMessage="No promotions have ended yet."
            />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
