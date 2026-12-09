import { CalendarClock, CircleCheck, CircleSlash, Plus } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type PromotionStatus = "active" | "scheduled" | "ended"

type Discount =
  | { kind: "percent"; value: number }
  | { kind: "amount"; value: number }

type Promotion = {
  id: string
  name: string
  discount: Discount
  startsOn: string // YYYY-MM-DD
  endsOn: string // YYYY-MM-DD
}

const PROMOTIONS: Promotion[] = [
  {
    id: "promo-1",
    name: "Winter Pantry Sale",
    discount: { kind: "percent", value: 15 },
    startsOn: "2026-11-20",
    endsOn: "2026-12-10",
  },
  {
    id: "promo-2",
    name: "Christmas Bakery Bundle",
    discount: { kind: "amount", value: 3 },
    startsOn: "2026-12-01",
    endsOn: "2026-12-24",
  },
  {
    id: "promo-3",
    name: "Festive Wine Tasting",
    discount: { kind: "percent", value: 20 },
    startsOn: "2026-12-15",
    endsOn: "2026-12-22",
  },
  {
    id: "promo-4",
    name: "New Year Produce Week",
    discount: { kind: "percent", value: 10 },
    startsOn: "2027-01-02",
    endsOn: "2027-01-08",
  },
  {
    id: "promo-5",
    name: "Black Friday Deals",
    discount: { kind: "percent", value: 25 },
    startsOn: "2026-11-27",
    endsOn: "2026-11-29",
  },
  {
    id: "promo-6",
    name: "Autumn Coffee Club",
    discount: { kind: "amount", value: 2 },
    startsOn: "2026-09-01",
    endsOn: "2026-10-31",
  },
]

const STATUS_CONFIG: Record<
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

function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function formatDiscount(discount: Discount): string {
  return discount.kind === "percent"
    ? `${discount.value}% off`
    : `$${discount.value.toFixed(2)} off`
}

function getStatus(promotion: Promotion, today: string): PromotionStatus {
  if (promotion.endsOn < today) return "ended"
  if (promotion.startsOn > today) return "scheduled"
  return "active"
}

function StatusBadge({ status }: { status: PromotionStatus }) {
  const { label, variant, icon: Icon } = STATUS_CONFIG[status]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}

function PromotionSection({
  title,
  description,
  promotions,
  emptyText,
}: {
  title: string
  description: string
  promotions: Promotion[]
  emptyText: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {promotions.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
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
              {promotions.map((promotion) => (
                <TableRow key={promotion.id}>
                  <TableCell className="font-medium">{promotion.name}</TableCell>
                  <TableCell>{formatDiscount(promotion.discount)}</TableCell>
                  <TableCell>
                    {formatDate(promotion.startsOn)} – {formatDate(promotion.endsOn)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={getStatus(promotion, toIsoDate(new Date()))} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

export default function PromotionsListScreen() {
  const today = toIsoDate(new Date())

  const active = PROMOTIONS.filter((p) => getStatus(p, today) === "active").sort(
    (a, b) => a.endsOn.localeCompare(b.endsOn),
  )
  const scheduled = PROMOTIONS.filter(
    (p) => getStatus(p, today) === "scheduled",
  ).sort((a, b) => a.startsOn.localeCompare(b.startsOn))
  const ended = PROMOTIONS.filter((p) => getStatus(p, today) === "ended").sort(
    (a, b) => b.endsOn.localeCompare(a.endsOn),
  )

  function handleCreatePromotion() {
    toast.info("New promotion: the editor opens here")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <Toaster />

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market discounts, grouped by whether they are running now.
          </p>
        </div>
        <Button onClick={handleCreatePromotion}>
          <Plus aria-hidden="true" />
          New promotion
        </Button>
      </header>

      <PromotionSection
        title="Active"
        description={`${active.length} running now, soonest to end first`}
        promotions={active}
        emptyText="No promotions are running right now."
      />

      <PromotionSection
        title="Scheduled"
        description={`${scheduled.length} starting later, soonest first`}
        promotions={scheduled}
        emptyText="No promotions are scheduled."
      />

      <PromotionSection
        title="Ended"
        description={`${ended.length} finished, most recent first`}
        promotions={ended}
        emptyText="No promotions have ended yet."
      />
    </main>
  )
}
