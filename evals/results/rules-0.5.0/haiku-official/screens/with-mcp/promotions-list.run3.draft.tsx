import { useState } from "react"
import { CalendarClock, CircleCheck, CircleSlash, Plus, Tag } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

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
  { id: "p1", name: "Spring produce sale", code: "SPRING20", discount: "20% off", startDate: "Apr 1, 2025", endDate: "Apr 30, 2025", status: "active" },
  { id: "p2", name: "Loyalty member week", code: "LOYAL10", discount: "10% off", startDate: "Apr 14, 2025", endDate: "Apr 20, 2025", status: "active" },
  { id: "p3", name: "Bakery bundle", code: "BAKE5", discount: "$5 off", startDate: "Apr 21, 2025", endDate: "Apr 27, 2025", status: "active" },
  { id: "p4", name: "Summer grilling", code: "GRILL15", discount: "15% off", startDate: "May 15, 2025", endDate: "May 31, 2025", status: "scheduled" },
  { id: "p5", name: "Free delivery weekend", code: "SHIPFREE", discount: "Free delivery", startDate: "Jun 6, 2025", endDate: "Jun 8, 2025", status: "scheduled" },
  { id: "p6", name: "Winter pantry clearance", code: "PANTRY25", discount: "25% off", startDate: "Jan 5, 2025", endDate: "Jan 31, 2025", status: "ended" },
  { id: "p7", name: "New year wine tasting", code: "WINE12", discount: "$12 off", startDate: "Dec 28, 2024", endDate: "Jan 2, 2025", status: "ended" },
]

const STATUS_BADGE: Record<PromotionStatus, { label: string; variant: "success" | "info" | "secondary"; icon: typeof CircleCheck }> = {
  active: { label: "Active", variant: "success", icon: CircleCheck },
  scheduled: { label: "Scheduled", variant: "info", icon: CalendarClock },
  ended: { label: "Ended", variant: "secondary", icon: CircleSlash },
}

const TABS: { value: PromotionStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "scheduled", label: "Scheduled" },
  { value: "ended", label: "Ended" },
]

function PromotionTable({ items, emptyText }: { items: Promotion[]; emptyText: string }) {
  if (items.length === 0) {
    return <p className="p-6 text-sm text-muted-foreground">{emptyText}</p>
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
        {items.map((promotion) => {
          const status = STATUS_BADGE[promotion.status]
          const StatusIcon = status.icon
          return (
            <TableRow key={promotion.id}>
              <TableCell>
                <div className="font-medium text-foreground">{promotion.name}</div>
                <div className="text-xs text-muted-foreground">Code {promotion.code}</div>
              </TableCell>
              <TableCell>{promotion.discount}</TableCell>
              <TableCell>
                {promotion.startDate} – {promotion.endDate}
              </TableCell>
              <TableCell>
                <Badge variant={status.variant}>
                  <StatusIcon />
                  {status.label}
                </Badge>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

export default function PromotionsPage() {
  const [tab, setTab] = useState<PromotionStatus>("active")

  const countFor = (status: PromotionStatus) => PROMOTIONS.filter((p) => p.status === status).length

  const handleCreate = () => {
    toast("New promotion draft opened")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market discounts across the store and online.</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus />
          Create promotion
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All promotions</CardTitle>
          <CardDescription>
            {countFor("active")} active, {countFor("scheduled")} scheduled, {countFor("ended")} ended
          </CardDescription>
          <CardAction>
            <Tag className="text-muted-foreground" aria-hidden="true" />
          </CardAction>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(value) => setTab(value as PromotionStatus)}>
            <TabsList>
              {TABS.map((item) => (
                <TabsTrigger key={item.value} value={item.value}>
                  {item.label} ({countFor(item.value)})
                </TabsTrigger>
              ))}
            </TabsList>
            {TABS.map((item) => (
              <TabsContent key={item.value} value={item.value}>
                <PromotionTable
                  items={PROMOTIONS.filter((p) => p.status === item.value)}
                  emptyText={`No ${item.label.toLowerCase()} promotions.`}
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
      <Toaster />
    </main>
  )
}
