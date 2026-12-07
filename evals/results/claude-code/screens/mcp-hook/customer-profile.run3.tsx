import { useState, type ReactNode } from "react"
import {
  Award,
  CircleCheck,
  CircleX,
  Clock,
  Mail,
  MapPin,
  Package,
  Phone,
  Save,
  Truck,
} from "lucide-react"
import { toast } from "sonner"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type BadgeVariant =
  | "default"
  | "secondary"
  | "outline"
  | "info"
  | "success"
  | "warning"
  | "destructive"

type OrderStatus = "delivered" | "shipped" | "packing" | "pending-payment" | "refunded"

type Order = {
  id: string
  placedOn: string
  status: OrderStatus
  items: number
  totalPence: number
}

const CUSTOMER = {
  id: "FM-204817",
  name: "Eleanor Hart",
  email: "eleanor.hart@example.com",
  phone: "+44 7700 900123",
  address: "14 Orchard Lane, Bristol BS1 4QT",
  customerSince: "2019-03-14",
}

const LOYALTY = {
  tier: "Gold",
  points: 3420,
  nextTier: "Platinum",
  pointsForNextTier: 5000,
}

const LOYALTY_TIER_VARIANT: Record<string, BadgeVariant> = {
  Bronze: "outline",
  Silver: "secondary",
  Gold: "default",
  Platinum: "info",
}

const ORDER_STATUS: Record<
  OrderStatus,
  { label: string; variant: BadgeVariant; icon: ReactNode }
> = {
  delivered: { label: "Delivered", variant: "success", icon: <CircleCheck /> },
  shipped: { label: "Shipped", variant: "info", icon: <Truck /> },
  packing: { label: "Packing", variant: "warning", icon: <Package /> },
  "pending-payment": { label: "Pending payment", variant: "secondary", icon: <Clock /> },
  refunded: { label: "Refunded", variant: "destructive", icon: <CircleX /> },
}

const RECENT_ORDERS: Order[] = [
  { id: "#FM-10482", placedOn: "2026-12-05", status: "packing", items: 3, totalPence: 6850 },
  { id: "#FM-10469", placedOn: "2026-11-28", status: "shipped", items: 2, totalPence: 4215 },
  { id: "#FM-10451", placedOn: "2026-11-19", status: "delivered", items: 5, totalPence: 11730 },
  { id: "#FM-10437", placedOn: "2026-11-02", status: "delivered", items: 1, totalPence: 1899 },
  { id: "#FM-10420", placedOn: "2026-10-22", status: "refunded", items: 2, totalPence: 3440 },
  { id: "#FM-10398", placedOn: "2026-10-08", status: "delivered", items: 4, totalPence: 8125 },
  { id: "#FM-10381", placedOn: "2026-09-30", status: "delivered", items: 2, totalPence: 2760 },
  { id: "#FM-10364", placedOn: "2026-09-12", status: "delivered", items: 6, totalPence: 13480 },
  { id: "#FM-10347", placedOn: "2026-08-25", status: "delivered", items: 1, totalPence: 995 },
  { id: "#FM-10330", placedOn: "2026-08-03", status: "pending-payment", items: 3, totalPence: 5410 },
]

const INITIAL_NOTE =
  "Prefers delivery in the morning. Asked about a bulk order for the spring fair; follow up in January."

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

function formatDate(iso: string) {
  return dateFormat.format(new Date(iso))
}

export default function CustomerProfile() {
  const [savedNote, setSavedNote] = useState(INITIAL_NOTE)
  const [note, setNote] = useState(INITIAL_NOTE)

  const noteChanged = note !== savedNote
  const tierProgress = Math.round((LOYALTY.points / LOYALTY.pointsForNextTier) * 100)
  const pointsRemaining = LOYALTY.pointsForNextTier - LOYALTY.points

  function saveNote() {
    setSavedNote(note)
    toast.success("Internal note saved")
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Customers / {CUSTOMER.id}</p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">{CUSTOMER.name}</h1>
          <Badge variant={LOYALTY_TIER_VARIANT[LOYALTY.tier] ?? "default"}>
            <Award />
            {LOYALTY.tier} member
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Customer since {formatDate(CUSTOMER.customerSince)}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact details</CardTitle>
              <CardDescription>Used for order and delivery messages.</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="flex min-w-0 flex-col">
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="break-all text-foreground">{CUSTOMER.email}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="flex flex-col">
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="text-foreground">{CUSTOMER.phone}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="flex flex-col">
                    <dt className="text-muted-foreground">Delivery address</dt>
                    <dd className="text-foreground">{CUSTOMER.address}</dd>
                  </div>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Loyalty</CardTitle>
              <CardDescription>
                {pointsRemaining.toLocaleString("en-GB")} points to {LOYALTY.nextTier}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium text-foreground">{LOYALTY.tier}</span>
                <span className="text-muted-foreground">
                  {LOYALTY.points.toLocaleString("en-GB")} / {LOYALTY.pointsForNextTier.toLocaleString("en-GB")} points
                </span>
              </div>
              <Progress
                value={tierProgress}
                variant="neutral"
                aria-label={`${tierProgress}% of the way to ${LOYALTY.nextTier}`}
              />
              <p className="text-sm text-muted-foreground">
                {tierProgress}% of the way to {LOYALTY.nextTier}.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Last 10 orders</CardTitle>
              <CardDescription>Most recent first.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Placed</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {RECENT_ORDERS.map((order) => {
                    const status = ORDER_STATUS[order.status]
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{formatDate(order.placedOn)}</TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>
                            {status.icon}
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">{order.items}</TableCell>
                        <TableCell className="text-right">
                          {currency.format(order.totalPence / 100)}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Internal note</CardTitle>
              <CardDescription>Visible to the support team only.</CardDescription>
              <CardAction>
                <Button onClick={saveNote} disabled={!noteChanged}>
                  <Save />
                  Save note
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <label htmlFor="internal-note" className="text-sm font-medium text-foreground">
                Note for the support team
              </label>
              <Textarea
                id="internal-note"
                aria-describedby="internal-note-hint"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={4}
              />
              <p id="internal-note-hint" className="text-sm text-muted-foreground">
                {noteChanged ? "You have unsaved changes." : "Saved. Edit the note to enable saving."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
