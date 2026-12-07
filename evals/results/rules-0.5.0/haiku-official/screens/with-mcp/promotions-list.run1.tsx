import type { ReactNode } from "react"
import { CalendarClock, CircleCheck, CircleSlash, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
  code: string
  discount: string
  startsOn: string
  endsOn: string
  status: PromotionStatus
}

const PROMOTIONS: Promotion[] = [
  {
    id: "PRM-1041",
    name: "Spring produce sale",
    code: "SPRING20",
    discount: "20% off",
    startsOn: "Mar 1, 2025",
    endsOn: "Mar 31, 2025",
    status: "active",
  },
  {
    id: "PRM-1048",
    name: "Weekend bakery bundle",
    code: "BAKE5",
    discount: "$5 off",
    startsOn: "Mar 8, 2025",
    endsOn: "Mar 9, 2025",
    status: "active",
  },
  {
    id: "PRM-1052",
    name: "Loyalty members week",
    code: "FERN10",
    discount: "10% off",
    startsOn: "Mar 14, 2025",
    endsOn: "Mar 21, 2025",
    status: "active",
  },
  {
    id: "PRM-1057",
    name: "Easter brunch offer",
    code: "EASTER15",
    discount: "15% off",
    startsOn: "Apr 17, 2025",
    endsOn: "Apr 21, 2025",
    status: "scheduled",
  },
  {
    id: "PRM-1061",
    name: "Summer grill range",
    code: "GRILL8",
    discount: "$8 off",
    startsOn: "May 24, 2025",
    endsOn: "Jun 1, 2025",
    status: "scheduled",
  },
  {
    id: "PRM-0997",
    name: "Winter soup week",
    code: "SOUP12",
    discount: "12% off",
    startsOn: "Feb 1, 2025",
    endsOn: "Feb 14, 2025",
    status: "ended",
  },
  {
    id: "PRM-1012",
    name: "New year pantry",
    code: "PANTRY25",
    discount: "25% off",
    startsOn: "Jan 2, 2025",
    endsOn: "Jan 12, 2025",
    status: "ended",
  },
]

const STATUS_BADGE: Record<
  PromotionStatus,
  {
    label: string
    variant: "success" | "info" | "secondary"
    icon: ReactNode
  }
> = {
  active: {
    label: "Active",
    variant: "success",
    icon: <CircleCheck className="size-3" aria-hidden="true" />,
  },
  scheduled: {
    label: "Scheduled",
    variant: "info",
    icon: <CalendarClock className="size-3" aria-hidden="true" />,
  },
  ended: {
    label: "Ended",
    variant: "secondary",
    icon: <CircleSlash className="size-3" aria-hidden="true" />,
  },
}

function StatusBadge({ status }: { status: PromotionStatus }) {
  const config = STATUS_BADGE[status]
  return (
    <Badge variant={config.variant}>
      {config.icon}
      {config.label}
    </Badge>
  )
}

function PromotionsTable({
  promotions,
  emptyLabel,
}: {
  promotions: Promotion[]
  emptyLabel: string
}) {
  return (
    <Card>
      <CardContent className="p-0">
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
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  {emptyLabel}
                </TableCell>
              </TableRow>
            ) : (
              promotions.map((promotion) => (
                <TableRow key={promotion.id}>
                  <TableCell>
                    <div className="font-medium">{promotion.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {promotion.id} · Code {promotion.code}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {promotion.discount}
                  </TableCell>
                  <TableCell>{promotion.startsOn}</TableCell>
                  <TableCell>{promotion.endsOn}</TableCell>
                  <TableCell>
                    <StatusBadge status={promotion.status} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export default function PromotionsPage() {
  const activePromotions = PROMOTIONS.filter((p) => p.status === "active")
  const scheduledPromotions = PROMOTIONS.filter((p) => p.status === "scheduled")
  const endedPromotions = PROMOTIONS.filter((p) => p.status === "ended")

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market discounts across active, scheduled and ended offers.
          </p>
        </div>
        <Button>
          <Plus aria-hidden="true" />
          Create promotion
        </Button>
      </header>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Active ({activePromotions.length})</TabsTrigger>
          <TabsTrigger value="scheduled">
            Scheduled ({scheduledPromotions.length})
          </TabsTrigger>
          <TabsTrigger value="ended">Ended ({endedPromotions.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          <PromotionsTable
            promotions={activePromotions}
            emptyLabel="No active promotions right now."
          />
        </TabsContent>
        <TabsContent value="scheduled" className="mt-4">
          <PromotionsTable
            promotions={scheduledPromotions}
            emptyLabel="No promotions are scheduled."
          />
        </TabsContent>
        <TabsContent value="ended" className="mt-4">
          <PromotionsTable
            promotions={endedPromotions}
            emptyLabel="No ended promotions yet."
          />
        </TabsContent>
      </Tabs>
    </main>
  )
}
