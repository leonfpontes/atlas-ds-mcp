// Requires <Toaster /> mounted once at the app root.
import { useState, type FormEvent } from "react"
import { Archive, CalendarClock, CircleCheck, Plus, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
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
  scope: string
  discountPercent: number
  startsOn: string
  endsOn: string
  status: PromotionStatus
}

const PROMOTIONS: Promotion[] = [
  {
    id: "promo-1",
    name: "Spring produce sale",
    scope: "Fresh produce",
    discountPercent: 15,
    startsOn: "Apr 1, 2025",
    endsOn: "Apr 30, 2025",
    status: "active",
  },
  {
    id: "promo-2",
    name: "Member Monday",
    scope: "All dairy",
    discountPercent: 10,
    startsOn: "Every Monday",
    endsOn: "Ongoing",
    status: "active",
  },
  {
    id: "promo-3",
    name: "Summer BBQ week",
    scope: "Meat and grill",
    discountPercent: 20,
    startsOn: "Jun 2, 2025",
    endsOn: "Jun 8, 2025",
    status: "scheduled",
  },
  {
    id: "promo-4",
    name: "Bakery launch",
    scope: "Bakery",
    discountPercent: 5,
    startsOn: "Jul 1, 2025",
    endsOn: "Jul 31, 2025",
    status: "scheduled",
  },
  {
    id: "promo-5",
    name: "Winter clearance",
    scope: "Seasonal goods",
    discountPercent: 30,
    startsOn: "Feb 1, 2025",
    endsOn: "Feb 14, 2025",
    status: "ended",
  },
  {
    id: "promo-6",
    name: "New year pantry",
    scope: "Dry goods",
    discountPercent: 12,
    startsOn: "Jan 2, 2025",
    endsOn: "Jan 15, 2025",
    status: "ended",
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
  ended: { label: "Ended", variant: "secondary", icon: Archive },
}

const STATUS_ORDER: PromotionStatus[] = ["active", "scheduled", "ended"]

function PromotionStatusBadge({ status }: { status: PromotionStatus }) {
  const config = STATUS_CONFIG[status]
  const Icon = config.icon
  return (
    <Badge variant={config.variant}>
      <Icon />
      {config.label}
    </Badge>
  )
}

function PromotionTable({ promotions }: { promotions: Promotion[] }) {
  if (promotions.length === 0) {
    return (
      <Card className="gap-0 py-0">
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          No promotions in this group yet.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="gap-0 overflow-hidden py-0">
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
          {promotions.map((promotion) => (
            <TableRow key={promotion.id}>
              <TableCell>
                <div className="font-medium text-foreground">{promotion.name}</div>
                <div className="text-sm text-muted-foreground">{promotion.scope}</div>
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums text-foreground">
                {promotion.discountPercent}% off
              </TableCell>
              <TableCell className="text-muted-foreground">
                {promotion.startsOn} – {promotion.endsOn}
              </TableCell>
              <TableCell>
                <PromotionStatusBadge status={promotion.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

export default function PromotionsPage() {
  const [open, setOpen] = useState(false)

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get("name") ?? "").trim()
    const discount = String(data.get("discount") ?? "").trim()
    toast.success(`Promotion "${name}" saved at ${discount}% off`)
    setOpen(false)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
            <Badge variant="warning">
              <TriangleAlert />
              Example data
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Discounts running at Fernhill Market, coming up, and past.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus />
              New promotion
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <DialogHeader>
                <DialogTitle>Create a promotion</DialogTitle>
                <DialogDescription>
                  Set the discount and the dates. It goes live on its start date.
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-2">
                <label htmlFor="promo-name" className="text-sm font-medium text-foreground">
                  Promotion name
                </label>
                <Input id="promo-name" name="name" required placeholder="Summer BBQ week" />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="promo-discount" className="text-sm font-medium text-foreground">
                  Discount (%)
                </label>
                <Input
                  id="promo-discount"
                  name="discount"
                  type="number"
                  min={1}
                  max={100}
                  required
                  placeholder="15"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label htmlFor="promo-start" className="text-sm font-medium text-foreground">
                    Starts on
                  </label>
                  <Input id="promo-start" name="start" type="date" required />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="promo-end" className="text-sm font-medium text-foreground">
                    Ends on
                  </label>
                  <Input id="promo-end" name="end" type="date" required />
                </div>
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">Save promotion</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <Tabs defaultValue="active" className="flex flex-col gap-4">
        <TabsList>
          {STATUS_ORDER.map((status) => {
            const count = PROMOTIONS.filter((p) => p.status === status).length
            return (
              <TabsTrigger key={status} value={status}>
                {STATUS_CONFIG[status].label} ({count})
              </TabsTrigger>
            )
          })}
        </TabsList>

        {STATUS_ORDER.map((status) => (
          <TabsContent key={status} value={status}>
            <PromotionTable promotions={PROMOTIONS.filter((p) => p.status === status)} />
          </TabsContent>
        ))}
      </Tabs>
    </main>
  )
}
