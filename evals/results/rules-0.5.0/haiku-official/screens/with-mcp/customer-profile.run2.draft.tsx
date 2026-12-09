import { useState, type ChangeEvent } from "react"
import { toast } from "sonner"
import {
  Award,
  CircleCheck,
  CircleX,
  Clock,
  Mail,
  MapPin,
  Package,
  Phone,
  TriangleAlert,
  Truck,
  type LucideIcon,
} from "lucide-react"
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"

type OrderStatus = "delivered" | "packing" | "shipped" | "cancelled"

const STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: LucideIcon }
> = {
  delivered: { label: "Delivered", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

const CUSTOMER = {
  name: "Maya Chen",
  id: "FM-20417",
  email: "maya.chen@example.com",
  phone: "(555) 014-2290",
  address: "118 Alder Street, Portland, OR 97209",
  memberSince: "March 2019",
  tier: "Gold",
  nextTier: "Platinum",
  points: 640,
  pointsToNext: 1000,
}

const ORDERS: {
  id: string
  date: string
  items: number
  status: OrderStatus
  total: string
}[] = [
  { id: "#1048", date: "Jun 14, 2025", items: 6, status: "shipped", total: "$128.40" },
  { id: "#1047", date: "Jun 11, 2025", items: 3, status: "packing", total: "$42.15" },
  { id: "#1042", date: "Jun 02, 2025", items: 9, status: "delivered", total: "$184.00" },
  { id: "#1039", date: "May 27, 2025", items: 2, status: "cancelled", total: "$19.90" },
  { id: "#1034", date: "May 18, 2025", items: 5, status: "delivered", total: "$76.25" },
  { id: "#1029", date: "May 04, 2025", items: 4, status: "delivered", total: "$63.80" },
  { id: "#1025", date: "Apr 22, 2025", items: 7, status: "delivered", total: "$141.60" },
  { id: "#1019", date: "Apr 09, 2025", items: 1, status: "delivered", total: "$12.50" },
  { id: "#1014", date: "Mar 28, 2025", items: 8, status: "delivered", total: "$158.75" },
  { id: "#1008", date: "Mar 12, 2025", items: 3, status: "delivered", total: "$54.30" },
]

const INITIAL_NOTES = [
  { id: 1, text: "Prefers substitutions to be called in, not swapped silently.", author: "Jordan P.", date: "Jun 03, 2025" },
]

type Note = { id: number; text: string; author: string; date: string }

export default function CustomerProfilePage() {
  const [draft, setDraft] = useState("")
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES)

  const pointsPercent = Math.round((CUSTOMER.points / CUSTOMER.pointsToNext) * 100)
  const pointsLeft = CUSTOMER.pointsToNext - CUSTOMER.points

  function handleDraftChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDraft(event.target.value)
  }

  function handleSaveNote() {
    const text = draft.trim()
    if (!text) return
    setNotes((current) => [
      { id: Date.now(), text, author: "You", date: "Today" },
      ...current,
    ])
    setDraft("")
    toast.success("Note saved to " + CUSTOMER.name + "'s profile")
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <Toaster />

      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">{CUSTOMER.name}</h1>
            <Badge variant="info">
              <Award aria-hidden="true" />
              {CUSTOMER.tier} tier
            </Badge>
            <Badge variant="warning">
              <TriangleAlert aria-hidden="true" />
              Example data
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">Customer {CUSTOMER.id} · Fernhill Market support</p>
        </div>
        <Button variant="outline">
          <Mail aria-hidden="true" />
          Email customer
        </Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact details</CardTitle>
              <CardDescription>Member since {CUSTOMER.memberSince}</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-4 text-sm">
                <div className="flex gap-3">
                  <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="flex flex-col">
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="break-all">{CUSTOMER.email}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="flex flex-col">
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="tabular-nums">{CUSTOMER.phone}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="flex flex-col">
                    <dt className="text-muted-foreground">Delivery address</dt>
                    <dd>{CUSTOMER.address}</dd>
                  </div>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Loyalty</CardTitle>
              <CardDescription>
                {CUSTOMER.tier} tier, {CUSTOMER.points.toLocaleString("en-US")} points
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Progress
                value={pointsPercent}
                variant="neutral"
                aria-label={pointsPercent + "% of the way to " + CUSTOMER.nextTier + " tier"}
              />
              <p className="text-sm tabular-nums">
                {CUSTOMER.points.toLocaleString("en-US")} of {CUSTOMER.pointsToNext.toLocaleString("en-US")} points
              </p>
              <p className="text-sm text-muted-foreground">
                {pointsLeft.toLocaleString("en-US")} points to {CUSTOMER.nextTier}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Last 10 orders</CardTitle>
              <CardDescription>Most recent first</CardDescription>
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
                    const meta = STATUS_META[order.status]
                    const StatusIcon = meta.icon
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium tabular-nums">{order.id}</TableCell>
                        <TableCell className="text-muted-foreground">{order.date}</TableCell>
                        <TableCell className="tabular-nums">{order.items}</TableCell>
                        <TableCell>
                          <Badge variant={meta.variant}>
                            <StatusIcon aria-hidden="true" />
                            {meta.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{order.total}</TableCell>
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
              <CardDescription>Visible to the support team only. Customers never see notes.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {notes.length > 0 && (
                <ul className="flex flex-col gap-3">
                  {notes.map((note) => (
                    <li key={note.id} className="flex flex-col gap-1 border-l-2 border-border pl-3 text-sm">
                      <p>{note.text}</p>
                      <p className="text-muted-foreground">
                        {note.author} · {note.date}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-col gap-2">
                <label htmlFor="internal-note" className="text-sm font-medium">
                  Add a note
                </label>
                <Textarea
                  id="internal-note"
                  aria-describedby="internal-note-hint"
                  placeholder="For example: customer asked for a refund call-back on Friday"
                  value={draft}
                  onChange={handleDraftChange}
                />
                <p id="internal-note-hint" className="text-sm text-muted-foreground">
                  {draft.trim() ? "Notes are saved with your name and the date." : "Write a note before saving."}
                </p>
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={handleSaveNote} disabled={!draft.trim()}>
                <Clock aria-hidden="true" />
                Save note
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </main>
  )
}
