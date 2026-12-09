import { useId, useState } from "react"
import { Mail, Phone, MapPin, Award, CircleCheck, Package, Truck, CircleX, Copy, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"

type OrderStatus = "Paid" | "Packing" | "Shipped" | "Refunded"

type Order = {
  id: string
  date: string
  items: number
  totalCents: number
  status: OrderStatus
}

type Customer = {
  id: string
  name: string
  email: string
  phone: string
  address: string[]
  memberSince: string
  tier: "Bronze" | "Silver" | "Gold"
  points: number
  tierFloor: number
  nextTier: string
  nextTierAt: number
}

const CUSTOMER: Customer = {
  id: "FM-20431",
  name: "Elena Whitford",
  email: "elena.whitford@example.com",
  phone: "+1 (555) 014-2290",
  address: ["18 Birch Lane", "Asheville, NC 28801"],
  memberSince: "March 2022",
  tier: "Silver",
  points: 2140,
  tierFloor: 1500,
  nextTier: "Gold",
  nextTierAt: 3000,
}

const ORDERS: Order[] = [
  { id: "FM-88214", date: "2026-12-05", items: 4, totalCents: 8420, status: "Paid" },
  { id: "FM-88190", date: "2026-11-29", items: 2, totalCents: 3615, status: "Shipped" },
  { id: "FM-88151", date: "2026-11-22", items: 7, totalCents: 12990, status: "Packing" },
  { id: "FM-88107", date: "2026-11-14", items: 1, totalCents: 1899, status: "Refunded" },
  { id: "FM-88066", date: "2026-11-02", items: 5, totalCents: 6745, status: "Paid" },
  { id: "FM-88023", date: "2026-10-26", items: 3, totalCents: 4380, status: "Paid" },
  { id: "FM-87985", date: "2026-10-11", items: 6, totalCents: 9125, status: "Shipped" },
  { id: "FM-87940", date: "2026-09-30", items: 2, totalCents: 2475, status: "Paid" },
  { id: "FM-87902", date: "2026-09-18", items: 8, totalCents: 15360, status: "Paid" },
  { id: "FM-87861", date: "2026-09-04", items: 3, totalCents: 5210, status: "Refunded" },
  { id: "FM-87820", date: "2026-08-21", items: 4, totalCents: 7040, status: "Paid" },
]

const INITIAL_NOTE =
  "Prefers delivery after 4 pm. Asked about bulk pricing on dairy in October; follow up before the holiday order window."

const STATUS_BADGE: Record<OrderStatus, { variant: "success" | "warning" | "info" | "destructive"; icon: typeof CircleCheck }> = {
  Paid: { variant: "success", icon: CircleCheck },
  Packing: { variant: "warning", icon: Package },
  Shipped: { variant: "info", icon: Truck },
  Refunded: { variant: "destructive", icon: CircleX },
}

const RECENT_ORDER_LIMIT = 10
const NOTE_MAX_LENGTH = 1000

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })

function formatDate(isoDate: string) {
  return shortDate.format(new Date(`${isoDate}T00:00:00`))
}

export default function CustomerProfileScreen() {
  const noteId = useId()
  const noteHintId = useId()
  const [note, setNote] = useState(INITIAL_NOTE)
  const [savedNote, setSavedNote] = useState(INITIAL_NOTE)

  const recentOrders = ORDERS.slice(0, RECENT_ORDER_LIMIT)
  const noteChanged = note !== savedNote
  const tierProgress = Math.round(
    ((CUSTOMER.points - CUSTOMER.tierFloor) / (CUSTOMER.nextTierAt - CUSTOMER.tierFloor)) * 100
  )
  const pointsToNext = CUSTOMER.nextTierAt - CUSTOMER.points

  function handleSaveNote() {
    const trimmed = note.trim()
    setNote(trimmed)
    setSavedNote(trimmed)
    toast.success("Internal note saved")
  }

  function handleCopyEmail() {
    navigator.clipboard
      .writeText(CUSTOMER.email)
      .then(() => toast.success("Email copied"))
      .catch(() => toast.error("Could not copy the email. Select it and copy it by hand."))
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{CUSTOMER.name}</h1>
          <Badge variant="outline">Customer {CUSTOMER.id}</Badge>
          <Badge variant="warning">
            <TriangleAlert aria-hidden="true" />
            Example data
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">Customer since {CUSTOMER.memberSince}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Contact details</CardTitle>
            <CardDescription>Used for order updates and receipts.</CardDescription>
            <CardAction>
              <Button variant="ghost" size="icon" aria-label="Copy email address" onClick={handleCopyEmail}>
                <Copy aria-hidden="true" />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Email</span>
                <a href={`mailto:${CUSTOMER.email}`} className="text-sm text-primary underline-offset-4 hover:underline">
                  {CUSTOMER.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Phone</span>
                <a href={`tel:${CUSTOMER.phone.replace(/[^+\d]/g, "")}`} className="text-sm text-primary underline-offset-4 hover:underline">
                  {CUSTOMER.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Delivery address</span>
                {CUSTOMER.address.map((line) => (
                  <span key={line} className="text-sm">
                    {line}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Loyalty tier</CardTitle>
            <CardDescription>Points reset each calendar year.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Award aria-hidden="true" className="size-5 text-foreground" />
              <span className="text-lg font-semibold">{CUSTOMER.tier}</span>
              <Badge variant="secondary">{CUSTOMER.points.toLocaleString("en-US")} points</Badge>
            </div>
            <Progress
              value={tierProgress}
              variant="neutral"
              aria-label={`${tierProgress}% of the way to ${CUSTOMER.nextTier}`}
            />
            <p className="text-sm text-muted-foreground">
              {pointsToNext.toLocaleString("en-US")} points to {CUSTOMER.nextTier} at{" "}
              {CUSTOMER.nextTierAt.toLocaleString("en-US")} points.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Last {RECENT_ORDER_LIMIT} orders</CardTitle>
          <CardDescription>Most recent first. Totals include tax and shipping.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => {
                const status = STATUS_BADGE[order.status]
                const StatusIcon = status.icon
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell>{formatDate(order.date)}</TableCell>
                    <TableCell>{order.items}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>
                        <StatusIcon aria-hidden="true" />
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{currency.format(order.totalCents / 100)}</TableCell>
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
          <CardDescription>Visible to the support team only. Customers never see this.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <label htmlFor={noteId} className="text-sm font-medium">
            Note for the support team
          </label>
          <Textarea
            id={noteId}
            aria-describedby={noteHintId}
            value={note}
            maxLength={NOTE_MAX_LENGTH}
            onChange={(event) => setNote(event.target.value)}
            rows={4}
          />
          <p id={noteHintId} className="text-xs text-muted-foreground">
            {note.length} of {NOTE_MAX_LENGTH} characters
          </p>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          {noteChanged ? <span className="text-sm text-muted-foreground">Unsaved changes</span> : null}
          <Button onClick={handleSaveNote}>
            Save note
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
