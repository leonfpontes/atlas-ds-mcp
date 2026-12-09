import { useState } from "react"
import { CalendarClock, CircleCheck, CircleSlash, Plus, Tag } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster } from "@/components/ui/sonner"

type PromotionStatus = "active" | "scheduled" | "ended"

type Promotion = {
  id: string
  name: string
  code: string
  discount: string
  startDate: string
  endDate: string
  status: PromotionStatus
}

const PROMOTIONS: Promotion[] = [
  {
    id: "PRM-1042",
    name: "Spring produce sale",
    code: "SPRING20",
    discount: "20% off",
    startDate: "Mar 1, 2025",
    endDate: "Mar 31, 2025",
    status: "active",
  },
  {
    id: "PRM-1047",
    name: "Loyalty members week",
    code: "LOYAL10",
    discount: "10% off",
    startDate: "Mar 10, 2025",
    endDate: "Mar 16, 2025",
    status: "active",
  },
  {
    id: "PRM-1051",
    name: "Bakery bundle",
    code: "BAKE5",
    discount: "$5 off",
    startDate: "Apr 5, 2025",
    endDate: "Apr 12, 2025",
    status: "scheduled",
  },
  {
    id: "PRM-1055",
    name: "Easter brunch",
    code: "EASTER15",
    discount: "15% off",
    startDate: "Apr 17, 2025",
    endDate: "Apr 21, 2025",
    status: "scheduled",
  },
  {
    id: "PRM-1031",
    name: "Winter pantry clearance",
    code: "PANTRY25",
    discount: "25% off",
    startDate: "Jan 6, 2025",
    endDate: "Feb 2, 2025",
    status: "ended",
  },
  {
    id: "PRM-1036",
    name: "Valentine's chocolate",
    code: "CHOC2",
    discount: "$2 off",
    startDate: "Feb 10, 2025",
    endDate: "Feb 14, 2025",
    status: "ended",
  },
]

const STATUS_CONFIG: Record<
  PromotionStatus,
  { label: string; variant: "success" | "info" | "secondary"; icon: typeof CircleCheck }
> = {
  active: { label: "Active", variant: "success", icon: CircleCheck },
  scheduled: { label: "Scheduled", variant: "info", icon: CalendarClock },
  ended: { label: "Ended", variant: "secondary", icon: CircleSlash },
}

const TABS: { value: PromotionStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "scheduled", label: "Scheduled" },
  { value: "ended", label: "Ended" },
]

function PromotionStatusBadge({ status }: { status: PromotionStatus }) {
  const { label, variant, icon: Icon } = STATUS_CONFIG[status]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}

function PromotionsTable({ promotions, emptyLabel }: { promotions: Promotion[]; emptyLabel: string }) {
  if (promotions.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">{emptyLabel}</p>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Promotion</TableHead>
          <TableHead>Code</TableHead>
          <TableHead>Discount</TableHead>
          <TableHead>Dates</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {promotions.map((promotion) => (
          <TableRow key={promotion.id}>
            <TableCell>
              <div className="flex flex-col">
                <span className="font-medium text-foreground">{promotion.name}</span>
                <span className="text-xs text-muted-foreground">{promotion.id}</span>
              </div>
            </TableCell>
            <TableCell>
              <span className="font-mono text-sm">{promotion.code}</span>
            </TableCell>
            <TableCell>{promotion.discount}</TableCell>
            <TableCell className="text-muted-foreground">
              {promotion.startDate} – {promotion.endDate}
            </TableCell>
            <TableCell>
              <PromotionStatusBadge status={promotion.status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export default function PromotionsPage() {
  const [tab, setTab] = useState<PromotionStatus>("active")

  const countFor = (status: PromotionStatus) =>
    PROMOTIONS.filter((promotion) => promotion.status === status).length

  return (
    <main className="min-h-screen bg-background p-6 text-foreground md:p-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">Promotions</h1>
            <p className="text-sm text-muted-foreground">
              Discounts for Fernhill Market shoppers, grouped by when they run.
            </p>
          </div>
          <Button
            onClick={() => toast.info("Opening the new promotion form")}
            className="shrink-0"
          >
            <Plus aria-hidden="true" />
            Create promotion
          </Button>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>All promotions</CardTitle>
            <CardDescription>
              {countFor("active")} active, {countFor("scheduled")} scheduled, {countFor("ended")} ended
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Tabs value={tab} onValueChange={(value) => setTab(value as PromotionStatus)}>
              <TabsList>
                {TABS.map((item) => (
                  <TabsTrigger key={item.value} value={item.value}>
                    {item.label}
                    <span className="text-muted-foreground">({countFor(item.value)})</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {TABS.map((item) => (
                <TabsContent key={item.value} value={item.value} className="mt-4">
                  <PromotionsTable
                    promotions={PROMOTIONS.filter((promotion) => promotion.status === item.value)}
                    emptyLabel={`No ${item.label.toLowerCase()} promotions right now.`}
                  />
                </TabsContent>
              ))}
            </Tabs>

            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Tag aria-hidden="true" className="size-3.5" />
              Ended promotions stay listed for reporting and can't be edited.
            </p>
          </CardContent>
        </Card>
      </div>
      <Toaster />
    </main>
  )
}
