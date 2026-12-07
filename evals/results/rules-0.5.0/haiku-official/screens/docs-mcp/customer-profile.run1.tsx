import { useState } from "react"
import { Award, CircleCheck, CircleX, Clock, Mail, MapPin, Phone, Truck } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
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
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

type OrderStatus = "delivered" | "packing" | "shipped" | "cancelled"

type Order = {
  id: string
  date: string
  items: number
  total: number
  status: OrderStatus
}

type InternalNote = {
  id: string
  author: string
  date: string
  text: string
}

const CUSTOMER = {
  name: "Elena Marsh",
  customerId: "FM-204118",
  customerSince: "March 2021",
  email: "elena.marsh@example.com",
  phone: "+1 (555) 014-2290",
  address: ["18 Alder Lane", "Portland, OR 97209", "United States"],
}

const LOYALTY = {
  tier: "Gold",
  points: 2840,
  nextTier: "Platinum",
  pointsForNextTier: 4000,
}

const ORDERS: Order[] = [
  { id: "#1048", date: "Jun 14, 2025", items: 6, total: 84.5, status: "packing" },
  { id: "#1041", date: "Jun 09, 2025", items: 3, total: 32.0, status: "shipped" },
  { id: "#1037", date: "Jun 02, 2025", items: 12, total: 149.75, status: "delivered" },
  { id: "#1029", date: "May 27, 2025", items: 1, total: 9.9, status: "cancelled" },
  { id: "#1024", date: "May 18, 2025", items: 8, total: 96.4, status: "delivered" },
  { id: "#1019", date: "May 06, 2025", items: 4, total: 41.2, status: "delivered" },
  { id: "#1012", date: "Apr 28, 2025", items: 5, total: 57.8, status: "delivered" },
  { id: "#1006", date: "Apr 15, 2025", items: 9, total: 118.6, status: "delivered" },
  { id: "#998", date: "Apr 03, 2025", items: 2, total: 22.35, status: "delivered" },
  { id: "#991", date: "Mar 22, 2025", items: 7, total: 73.0, status: "delivered" },
]

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: typeof CircleCheck }
> = {
  delivered: { label: "Delivered", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Clock },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

const INITIAL_NOTES: InternalNote[] = [
  {
    id: "n1",
    author: "Daniel Okafor",
    date: "Jun 10, 2025",
    text: "Customer asked for a substitution on order #1041. Offered the oat milk alternative; accepted.",
  },
  {
    id: "n2",
    author: "Priya Shah",
    date: "May 28, 2025",
    text: "Cancelled order #1029 at customer request. Refund issued to the original card.",
  },
]

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export default function CustomerProfilePage() {
  const [notes, setNotes] = useState<InternalNote[]>(INITIAL_NOTES)
  const [draft, setDraft] = useState("")

  const progressValue = Math.round((LOYALTY.points / LOYALTY.pointsForNextTier) * 100)
  const pointsToNext = LOYALTY.pointsForNextTier - LOYALTY.points

  const saveNote = () => {
    const text = draft.trim()
    if (!text) return
    setNotes((current) => [
      {
        id: `n${Date.now()}`,
        author: "You",
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
        text,
      },
      ...current,
    ])
    setDraft("")
    toast.success("Note saved")
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Customers</p>
            <h1 className="text-2xl font-semibold tracking-tight">{CUSTOMER.name}</h1>
            <p className="text-sm text-muted-foreground">
              Customer ID {CUSTOMER.customerId} · Customer since {CUSTOMER.customerSince}
            </p>
          </div>
          <Button variant="outline">
            <Mail />
            Email customer
          </Button>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent orders</CardTitle>
                <CardDescription>The last 10 orders, newest first.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Items</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ORDERS.map((order) => {
                      const status = STATUS_BADGE[order.status]
                      const StatusIcon = status.icon
                      return (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.id}</TableCell>
                          <TableCell className="text-muted-foreground">{order.date}</TableCell>
                          <TableCell className="text-right tabular-nums">{order.items}</TableCell>
                          <TableCell>
                            <Badge variant={status.variant}>
                              <StatusIcon />
                              {status.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {money.format(order.total)}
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
                <CardTitle>Internal notes</CardTitle>
                <CardDescription>Visible to the support team only. Customers never see these.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label htmlFor="internal-note" className="text-sm font-medium">
                    Add a note
                  </label>
                  <Textarea
                    id="internal-note"
                    aria-describedby="internal-note-hint"
                    placeholder="For example: customer prefers calls before 5 pm"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                  />
                  <p id="internal-note-hint" className="text-sm text-muted-foreground">
                    Notes stay on this profile for every agent who opens it.
                  </p>
                </div>

                <div className="flex justify-end">
                  <Button onClick={saveNote} disabled={draft.trim() === ""}>
                    Save note
                  </Button>
                </div>

                <ul className="flex flex-col divide-y divide-border border-t border-border">
                  {notes.map((note) => (
                    <li key={note.id} className="flex flex-col gap-1 py-4">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">{note.author}</span> · {note.date}
                      </p>
                      <p className="text-sm">{note.text}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact details</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="flex flex-col gap-4 text-sm">
                  <div className="flex gap-3">
                    <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div className="flex flex-col">
                      <dt className="text-muted-foreground">Email</dt>
                      <dd className="break-all">{CUSTOMER.email}</dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div className="flex flex-col">
                      <dt className="text-muted-foreground">Phone</dt>
                      <dd>{CUSTOMER.phone}</dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div className="flex flex-col">
                      <dt className="text-muted-foreground">Delivery address</dt>
                      <dd className="flex flex-col">
                        {CUSTOMER.address.map((line) => (
                          <span key={line}>{line}</span>
                        ))}
                      </dd>
                    </div>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Loyalty tier</CardTitle>
                <CardAction>
                  <Badge variant="info">
                    <Award />
                    {LOYALTY.tier}
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium tabular-nums">{LOYALTY.points.toLocaleString("en-US")} points</span>
                  <span className="text-muted-foreground tabular-nums">
                    {LOYALTY.pointsForNextTier.toLocaleString("en-US")} for {LOYALTY.nextTier}
                  </span>
                </div>
                <Progress value={progressValue} aria-label={`Progress to ${LOYALTY.nextTier}`} />
                <p className="text-sm text-muted-foreground">
                  {pointsToNext.toLocaleString("en-US")} points to reach {LOYALTY.nextTier}.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Toaster position="bottom-right" />
    </main>
  )
}
