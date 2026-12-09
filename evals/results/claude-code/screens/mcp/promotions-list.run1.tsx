import { CalendarClock, CircleCheck, CircleSlash, Plus } from "lucide-react"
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

type PromotionStatus = "active" | "scheduled" | "ended"

type Promotion = {
  id: string
  name: string
  scope: string
  discount: { kind: "percent" | "amount"; value: number }
  startsOn: string
  endsOn: string
  status: PromotionStatus
}

const PROMOTIONS: Promotion[] = [
  {
    id: "promo-101",
    name: "Harvest Week",
    scope: "Fresh produce",
    discount: { kind: "percent", value: 10 },
    startsOn: "2026-11-25",
    endsOn: "2026-12-10",
    status: "active",
  },
  {
    id: "promo-102",
    name: "Holiday Baking",
    scope: "Flour, sugar and baking",
    discount: { kind: "percent", value: 20 },
    startsOn: "2026-12-01",
    endsOn: "2026-12-24",
    status: "active",
  },
  {
    id: "promo-103",
    name: "Boxing Day Sale",
    scope: "Household and cleaning",
    discount: { kind: "percent", value: 25 },
    startsOn: "2026-12-26",
    endsOn: "2026-12-31",
    status: "scheduled",
  },
  {
    id: "promo-104",
    name: "New Year Pantry",
    scope: "Orders over $50",
    discount: { kind: "amount", value: 5 },
    startsOn: "2027-01-02",
    endsOn: "2027-01-15",
    status: "scheduled",
  },
  {
    id: "promo-105",
    name: "Black Friday",
    scope: "Whole store",
    discount: { kind: "percent", value: 30 },
    startsOn: "2026-11-27",
    endsOn: "2026-11-29",
    status: "ended",
  },
  {
    id: "promo-106",
    name: "Autumn Dairy Days",
    scope: "Dairy and eggs",
    discount: { kind: "percent", value: 15 },
    startsOn: "2026-09-01",
    endsOn: "2026-09-30",
    status: "ended",
  },
]

const SECTIONS: { status: PromotionStatus; title: string; description: string }[] = [
  {
    status: "active",
    title: "Active",
    description: "Running now and applied at the till.",
  },
  {
    status: "scheduled",
    title: "Scheduled",
    description: "Approved and waiting for their start date.",
  },
  {
    status: "ended",
    title: "Ended",
    description: "Finished. Kept for reporting.",
  },
]

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(`${isoDate}T00:00:00Z`))
}

function formatDiscount(discount: Promotion["discount"]): string {
  return discount.kind === "percent"
    ? `${discount.value}% off`
    : `$${discount.value.toFixed(2)} off`
}

function StatusBadge({ status }: { status: PromotionStatus }) {
  if (status === "active") {
    return (
      <Badge variant="success">
        <CircleCheck />
        Active
      </Badge>
    )
  }
  if (status === "scheduled") {
    return (
      <Badge variant="info">
        <CalendarClock />
        Scheduled
      </Badge>
    )
  }
  return (
    <Badge variant="secondary">
      <CircleSlash />
      Ended
    </Badge>
  )
}

export default function PromotionsListScreen() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market discounts, grouped by status.
          </p>
        </div>
        <Button
          onClick={() => toast("New promotion form is not connected yet")}
        >
          <Plus />
          New promotion
        </Button>
      </header>

      {SECTIONS.map((section) => {
        const rows = PROMOTIONS.filter((promo) => promo.status === section.status)

        return (
          <Card key={section.status}>
            <CardHeader>
              <CardTitle>{section.title}</CardTitle>
              <CardDescription>{section.description}</CardDescription>
              <CardAction>
                <span className="text-sm text-muted-foreground">
                  {rows.length} {rows.length === 1 ? "promotion" : "promotions"}
                </span>
              </CardAction>
            </CardHeader>
            <CardContent>
              {rows.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No {section.title.toLowerCase()} promotions.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Promotion</TableHead>
                      <TableHead className="text-right">Discount</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((promo) => (
                      <TableRow key={promo.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground">
                              {promo.name}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {promo.scope}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatDiscount(promo.discount)}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {formatDate(promo.startsOn)} – {formatDate(promo.endsOn)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={promo.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )
      })}
    </main>
  )
}
