import { CalendarClock, Archive, CircleCheck, Plus, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"

type PromotionStatus = "active" | "scheduled" | "ended"

type Promotion = {
  id: string
  name: string
  code: string
  discount: string
  start: string
  end: string
  status: PromotionStatus
}

const PROMOTIONS: Promotion[] = [
  {
    id: "p-101",
    name: "Spring produce week",
    code: "SPRINGPRODUCE",
    discount: "15% off",
    start: "2025-03-03",
    end: "2025-03-16",
    status: "active",
  },
  {
    id: "p-102",
    name: "Loyalty members bakery",
    code: "BAKERYMEMBER",
    discount: "$3 off",
    start: "2025-02-24",
    end: "2025-04-30",
    status: "active",
  },
  {
    id: "p-103",
    name: "Easter brunch bundle",
    code: "EASTERBRUNCH",
    discount: "Buy 2, get 1 free",
    start: "2025-04-14",
    end: "2025-04-21",
    status: "scheduled",
  },
  {
    id: "p-104",
    name: "Summer grilling event",
    code: "GRILLSUMMER",
    discount: "20% off",
    start: "2025-06-06",
    end: "2025-06-22",
    status: "scheduled",
  },
  {
    id: "p-105",
    name: "Winter soup sale",
    code: "SOUPWARM",
    discount: "10% off",
    start: "2025-01-06",
    end: "2025-02-09",
    status: "ended",
  },
  {
    id: "p-106",
    name: "Back to school pantry",
    code: "PANTRY25",
    discount: "$5 off $40",
    start: "2024-08-19",
    end: "2024-09-08",
    status: "ended",
  },
]

const STATUS_CONFIG: Record<
  PromotionStatus,
  {
    label: string
    variant: "success" | "info" | "outline"
    icon: LucideIcon
  }
> = {
  active: { label: "Active", variant: "success", icon: CircleCheck },
  scheduled: { label: "Scheduled", variant: "info", icon: CalendarClock },
  ended: { label: "Ended", variant: "outline", icon: Archive },
}

const TABS: { value: PromotionStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "scheduled", label: "Scheduled" },
  { value: "ended", label: "Ended" },
]

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatDate(iso: string) {
  return dateFormatter.format(new Date(`${iso}T00:00:00`))
}

function PromotionStatusBadge({ status }: { status: PromotionStatus }) {
  const config = STATUS_CONFIG[status]
  const Icon = config.icon
  return (
    <Badge variant={config.variant}>
      <Icon className="size-3.5" aria-hidden="true" />
      {config.label}
    </Badge>
  )
}

function PromotionTable({ promotions }: { promotions: Promotion[] }) {
  return (
    <div className="overflow-hidden rounded-md border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Promotion</TableHead>
            <TableHead>Discount</TableHead>
            <TableHead>Starts</TableHead>
            <TableHead>Ends</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {promotions.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                No promotions in this group.
              </TableCell>
            </TableRow>
          ) : (
            promotions.map((promotion) => (
              <TableRow key={promotion.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium text-foreground">{promotion.name}</span>
                    <span className="text-sm text-muted-foreground">Code {promotion.code}</span>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{promotion.discount}</TableCell>
                <TableCell className="tabular-nums text-muted-foreground">
                  {formatDate(promotion.start)}
                </TableCell>
                <TableCell className="tabular-nums text-muted-foreground">
                  {formatDate(promotion.end)}
                </TableCell>
                <TableCell>
                  <PromotionStatusBadge status={promotion.status} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}

export default function PromotionsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
          <p className="text-muted-foreground">
            Discounts running now, coming up, and already finished at Fernhill Market.
          </p>
        </div>
        <Button onClick={() => toast("New promotion draft started")}>
          <Plus aria-hidden="true" />
          New promotion
        </Button>
      </header>

      <Tabs defaultValue="active" className="gap-4">
        <TabsList>
          {TABS.map((tab) => {
            const count = PROMOTIONS.filter((promotion) => promotion.status === tab.value).length
            return (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label} ({count})
              </TabsTrigger>
            )
          })}
        </TabsList>

        {TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            <PromotionTable
              promotions={PROMOTIONS.filter((promotion) => promotion.status === tab.value)}
            />
          </TabsContent>
        ))}
      </Tabs>
    </main>
  )
}
