import { useState, type ReactNode } from "react"
import { CircleCheck, CircleX, Award, Mail, MapPin, Package, Phone, Truck, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded" | "cancelled"

const CUSTOMER = {
  name: "Elena Marsh",
  customerId: "FM-20417",
  email: "elena.marsh@example.com",
  phone: "+1 (555) 014-2286",
  address: "58 Alder Lane, Portland, OR 97205",
  customerSince: "March 2019",
  tier: "Gold",
  nextTier: "Platinum",
  points: 1240,
  nextTierPoints: 2000,
}

const ORDERS: {
  id: string
  date: string
  items: number
  status: OrderStatus
  total: string
}[] = [
  { id: "#1048", date: "Jun 14, 2025", items: 6, status: "shipped", total: "$86.40" },
  { id: "#1047", date: "Jun 09, 2025", items: 3, status: "paid", total: "$34.15" },
  { id: "#1045", date: "May 28, 2025", items: 12, status: "paid", total: "$152.90" },
  { id: "#1043", date: "May 20, 2025", items: 2, status: "refunded", total: "$18.50" },
  { id: "#1041", date: "May 03, 2025", items: 8, status: "paid", total: "$97.25" },
  { id: "#1039", date: "Apr 22, 2025", items: 4, status: "cancelled", total: "$41.00" },
  { id: "#1036", date: "Apr 11, 2025", items: 5, status: "paid", total: "$63.80" },
  { id: "#1032", date: "Mar 30, 2025", items: 7, status: "paid", total: "$104.60" },
  { id: "#1029", date: "Mar 15, 2025", items: 1, status: "paid", total: "$12.99" },
  { id: "#1026", date: "Feb 28, 2025", items: 9, status: "paid", total: "$121.35" },
]

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; variant: "success" | "info" | "destructive" | "outline"; icon: ReactNode }
> = {
  paid: { label: "Paid", variant: "success", icon: <CircleCheck aria-hidden="true" /> },
  packing: { label: "Packing", variant: "outline", icon: <Package aria-hidden="true" /> },
  shipped: { label: "Shipped", variant: "info", icon: <Truck aria-hidden="true" /> },
  refunded: { label: "Refunded", variant: "outline", icon: <Undo2 aria-hidden="true" /> },
  cancelled: { label: "Cancelled", variant: "destructive", icon: <CircleX aria-hidden="true" /> },
}

const INITIAL_NOTE = "Prefers email over phone. Asked about a delivery substitution policy on the June order."

export default function CustomerProfilePage() {
  const [note, setNote] = useState(INITIAL_NOTE)
  const [noteError, setNoteError] = useState(false)

  const pointsPercent = Math.round((CUSTOMER.points / CUSTOMER.nextTierPoints) * 100)
  const pointsToNext = CUSTOMER.nextTierPoints - CUSTOMER.points

  function handleSaveNote() {
    if (note.trim().length === 0) {
      setNoteError(true)
      return
    }
    setNoteError(false)
    toast.success("Note saved")
  }

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold">{CUSTOMER.name}</h1>
              <Badge variant="info">
                <Award aria-hidden="true" />
                {CUSTOMER.tier} member
              </Badge>
              <Badge variant="warning">Example data</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Customer {CUSTOMER.customerId} · Since {CUSTOMER.customerSince}
            </p>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact details</CardTitle>
                <CardDescription>Where support can reach this customer.</CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="grid gap-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div className="flex flex-col">
                      <dt className="text-muted-foreground">Email</dt>
                      <dd className="font-medium">{CUSTOMER.email}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div className="flex flex-col">
                      <dt className="text-muted-foreground">Phone</dt>
                      <dd className="font-medium">{CUSTOMER.phone}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div className="flex flex-col">
                      <dt className="text-muted-foreground">Delivery address</dt>
                      <dd className="font-medium">{CUSTOMER.address}</dd>
                    </div>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Loyalty tier</CardTitle>
                <CardDescription>
                  {pointsToNext.toLocaleString("en-US")} points to {CUSTOMER.nextTier}.
                </CardDescription>
                <CardAction>
                  <Badge variant="info">
                    <Award aria-hidden="true" />
                    {CUSTOMER.tier}
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Progress
                  value={pointsPercent}
                  variant="neutral"
                  aria-label={`${pointsPercent}% of the way to ${CUSTOMER.nextTier}`}
                />
                <p className="text-sm">
                  <span className="font-medium">{CUSTOMER.points.toLocaleString("en-US")}</span>
                  <span className="text-muted-foreground">
                    {" "}of {CUSTOMER.nextTierPoints.toLocaleString("en-US")} points ({pointsPercent}%)
                  </span>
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
                      <TableHead>Date</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ORDERS.map((order) => {
                      const status = STATUS_BADGE[order.status]
                      return (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.id}</TableCell>
                          <TableCell>{order.date}</TableCell>
                          <TableCell>{order.items}</TableCell>
                          <TableCell>
                            <Badge variant={status.variant}>
                              {status.icon}
                              {status.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">{order.total}</TableCell>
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
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="internal-note" className="text-sm font-medium">
                    Note for the support team
                  </label>
                  <Textarea
                    id="internal-note"
                    rows={4}
                    value={note}
                    onChange={(event) => {
                      setNote(event.target.value)
                      if (noteError) setNoteError(false)
                    }}
                    aria-invalid={noteError}
                    aria-describedby={noteError ? "internal-note-error" : "internal-note-hint"}
                    placeholder="For example: prefers SMS for delivery updates"
                  />
                  {noteError ? (
                    <p id="internal-note-error" className="text-sm text-destructive">
                      Write a note before saving.
                    </p>
                  ) : (
                    <p id="internal-note-hint" className="text-sm text-muted-foreground">
                      The next agent reads this before contacting the customer.
                    </p>
                  )}
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleSaveNote}>Save note</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  )
}
