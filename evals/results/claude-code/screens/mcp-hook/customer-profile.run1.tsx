import { useState } from "react"
import { Mail, Phone, MapPin, Award, Package, CircleCheck, CircleX, Truck, Copy, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

type OrderStatus = "Paid" | "Packing" | "Shipped" | "Refunded"

type Order = {
  id: string
  date: string
  status: OrderStatus
  items: number
  total: number
}

type Customer = {
  name: string
  customerId: string
  email: string
  phone: string
  address: string
  memberSince: string
  tier: string
  points: number
  nextTier: string
  pointsToNextTier: number
  tierTarget: number
}

const CUSTOMER: Customer = {
  name: "Eleanor Whitfield",
  customerId: "FM-204817",
  email: "eleanor.whitfield@example.com",
  phone: "+1 (555) 013-7742",
  address: "18 Alder Lane, Brookfield, OR 97201",
  memberSince: "March 2019",
  tier: "Gold",
  points: 3420,
  nextTier: "Platinum",
  pointsToNextTier: 1580,
  tierTarget: 5000,
}

const RECENT_ORDERS: Order[] = [
  { id: "FM-1048", date: "2026-12-05", status: "Packing", items: 4, total: 86.4 },
  { id: "FM-1041", date: "2026-11-28", status: "Shipped", items: 2, total: 34.9 },
  { id: "FM-1036", date: "2026-11-19", status: "Paid", items: 7, total: 142.15 },
  { id: "FM-1029", date: "2026-11-02", status: "Refunded", items: 1, total: 18.5 },
  { id: "FM-1024", date: "2026-10-21", status: "Paid", items: 5, total: 67.3 },
  { id: "FM-1017", date: "2026-10-08", status: "Paid", items: 3, total: 45.0 },
  { id: "FM-1011", date: "2026-09-26", status: "Shipped", items: 6, total: 119.99 },
  { id: "FM-1005", date: "2026-09-12", status: "Paid", items: 2, total: 22.4 },
  { id: "FM-998", date: "2026-08-30", status: "Paid", items: 8, total: 156.7 },
  { id: "FM-991", date: "2026-08-14", status: "Paid", items: 4, total: 61.25 },
]

const INITIAL_NOTE =
  "Prefers delivery on Tuesdays. Allergic to tree nuts: flag any substitutions before dispatch."

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const dateFormat = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" })

function formatDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T00:00:00`))
}

function StatusBadge({ status }: { status: OrderStatus }) {
  switch (status) {
    case "Paid":
      return (
        <Badge variant="success">
          <CircleCheck aria-hidden="true" />
          Paid
        </Badge>
      )
    case "Packing":
      return (
        <Badge variant="warning">
          <Package aria-hidden="true" />
          Packing
        </Badge>
      )
    case "Shipped":
      return (
        <Badge variant="info">
          <Truck aria-hidden="true" />
          Shipped
        </Badge>
      )
    case "Refunded":
      return (
        <Badge variant="destructive">
          <CircleX aria-hidden="true" />
          Refunded
        </Badge>
      )
  }
}

export default function CustomerProfileScreen() {
  const [savedNote, setSavedNote] = useState(INITIAL_NOTE)
  const [draftNote, setDraftNote] = useState(INITIAL_NOTE)

  const hasUnsavedNote = draftNote.trim() !== savedNote.trim()
  const tierProgress = Math.round((CUSTOMER.points / CUSTOMER.tierTarget) * 100)

  function handleSaveNote() {
    const trimmed = draftNote.trim()
    setSavedNote(trimmed)
    setDraftNote(trimmed)
    toast.success("Internal note saved")
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(CUSTOMER.email)
      toast.success("Email copied")
    } catch {
      toast.error("Could not copy the email")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Customers / {CUSTOMER.customerId}</p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{CUSTOMER.name}</h1>
          <Badge variant="info">
            <Award aria-hidden="true" />
            {CUSTOMER.tier} tier
          </Badge>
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
            <CardDescription>Use these to reach the customer.</CardDescription>
            <CardAction>
              <Button variant="ghost" size="icon" aria-label="Copy email address" onClick={handleCopyEmail}>
                <Copy />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Email</span>
                <a href={`mailto:${CUSTOMER.email}`} className="break-all underline underline-offset-4">
                  {CUSTOMER.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Phone</span>
                <a href={`tel:${CUSTOMER.phone.replace(/[^+\d]/g, "")}`} className="underline underline-offset-4">
                  {CUSTOMER.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Delivery address</span>
                <span>{CUSTOMER.address}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Loyalty tier</CardTitle>
            <CardDescription>
              {CUSTOMER.pointsToNextTier.toLocaleString("en-US")} points to {CUSTOMER.nextTier}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-3xl font-semibold">{CUSTOMER.points.toLocaleString("en-US")} pts</span>
              <span className="text-sm text-muted-foreground">
                {CUSTOMER.tier} of {CUSTOMER.nextTier}
              </span>
            </div>
            <Progress
              value={tierProgress}
              variant="neutral"
              aria-label={`${tierProgress}% of the way to ${CUSTOMER.nextTier}`}
            />
            <p className="text-sm text-muted-foreground">
              {tierProgress}% of the way to {CUSTOMER.nextTier} ({CUSTOMER.tierTarget.toLocaleString("en-US")} points).
            </p>
          </CardContent>
        </Card>
      </div>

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
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Items</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {RECENT_ORDERS.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.id}</TableCell>
                  <TableCell>{formatDate(order.date)}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-right">{order.items}</TableCell>
                  <TableCell className="text-right">{money.format(order.total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Internal note</CardTitle>
          <CardDescription>Visible to the support team only. The customer never sees this.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="internal-note" className="text-sm font-medium">
              Note for the support team
            </label>
            <Textarea
              id="internal-note"
              aria-describedby="internal-note-hint"
              value={draftNote}
              onChange={(event) => setDraftNote(event.target.value)}
              rows={4}
            />
            <p id="internal-note-hint" className="text-sm text-muted-foreground">
              {hasUnsavedNote ? "You have unsaved changes." : "All changes are saved."}
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              disabled={!hasUnsavedNote}
              onClick={() => setDraftNote(savedNote)}
            >
              Discard changes
            </Button>
            <Button disabled={!hasUnsavedNote || draftNote.trim() === ""} onClick={handleSaveNote}>
              Save note
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
