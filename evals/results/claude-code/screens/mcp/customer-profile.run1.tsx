import { useState } from "react"
import {
  Award,
  CircleCheck,
  CircleX,
  Clock,
  Copy,
  Mail,
  MapPin,
  Package,
  Phone,
  Save,
  Truck,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"

type OrderStatus = "paid" | "packing" | "shipped" | "delivered" | "refunded"

type Order = {
  id: string
  date: string
  items: number
  total: number
  status: OrderStatus
}

const CUSTOMER = {
  name: "Eleanor Whitfield",
  customerId: "FM-204817",
  email: "eleanor.whitfield@example.com",
  phone: "+44 7700 900418",
  address: ["14 Orchard Lane", "Bristol BS8 1QT", "United Kingdom"],
  preferredChannel: "Email",
  memberSince: "March 2019",
}

const LOYALTY = {
  tier: "Gold",
  points: 4280,
  nextTier: "Platinum",
  pointsToNextTier: 720,
  tierThreshold: 5000,
  expires: "31 March 2027",
}

const ORDERS: Order[] = [
  { id: "#1048", date: "2 Dec 2026", items: 4, total: 86.5, status: "packing" },
  { id: "#1041", date: "27 Nov 2026", items: 2, total: 34.0, status: "shipped" },
  { id: "#1036", date: "19 Nov 2026", items: 6, total: 142.75, status: "delivered" },
  { id: "#1029", date: "8 Nov 2026", items: 1, total: 18.9, status: "refunded" },
  { id: "#1022", date: "30 Oct 2026", items: 3, total: 57.2, status: "delivered" },
  { id: "#1017", date: "14 Oct 2026", items: 5, total: 99.0, status: "delivered" },
  { id: "#1011", date: "2 Oct 2026", items: 2, total: 41.4, status: "delivered" },
  { id: "#1006", date: "18 Sep 2026", items: 7, total: 163.3, status: "delivered" },
  { id: "#999", date: "4 Sep 2026", items: 2, total: 28.75, status: "paid" },
  { id: "#991", date: "21 Aug 2026", items: 3, total: 64.0, status: "delivered" },
]

const INITIAL_NOTE =
  "Prefers delivery to the side gate. Asked about a bulk order for the autumn event; follow up before 15 Dec."

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive" | "secondary"; icon: typeof CircleCheck }
> = {
  paid: { label: "Paid", variant: "secondary", icon: Clock },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  delivered: { label: "Delivered", variant: "success", icon: CircleCheck },
  refunded: { label: "Refunded", variant: "destructive", icon: CircleX },
}

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })

async function copyToClipboard(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(`${label} copied`)
  } catch {
    toast.error(`Could not copy the ${label.toLowerCase()}`)
  }
}

export default function CustomerProfile() {
  const [note, setNote] = useState(INITIAL_NOTE)
  const [savedNote, setSavedNote] = useState(INITIAL_NOTE)

  const recentOrders = ORDERS.slice(0, 10)
  const progress = Math.round((LOYALTY.points / LOYALTY.tierThreshold) * 100)
  const noteChanged = note.trim() !== savedNote.trim()

  function handleSaveNote() {
    const trimmed = note.trim()
    setNote(trimmed)
    setSavedNote(trimmed)
    toast.success("Internal note saved")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">{CUSTOMER.name}</h1>
          <Badge variant="info">
            <Award aria-hidden="true" />
            {LOYALTY.tier} tier
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Customer {CUSTOMER.customerId} · Member since {CUSTOMER.memberSince}
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact details</CardTitle>
            <CardDescription>Preferred channel: {CUSTOMER.preferredChannel}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground">Email</span>
                  <span className="text-sm text-foreground break-all">{CUSTOMER.email}</span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Copy email address"
                onClick={() => copyToClipboard(CUSTOMER.email, "Email address")}
              >
                <Copy />
              </Button>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground">Phone</span>
                  <span className="text-sm text-foreground">{CUSTOMER.phone}</span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Copy phone number"
                onClick={() => copyToClipboard(CUSTOMER.phone, "Phone number")}
              >
                <Copy />
              </Button>
            </div>

            <div className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Delivery address</span>
                {CUSTOMER.address.map((line) => (
                  <span key={line} className="text-sm text-foreground">
                    {line}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Loyalty tier</CardTitle>
            <CardDescription>
              {LOYALTY.tier} member · points expire {LOYALTY.expires}
            </CardDescription>
            <CardAction>
              <Badge variant="info">
                <Award aria-hidden="true" />
                {LOYALTY.tier}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-semibold text-foreground">
                {LOYALTY.points.toLocaleString("en-GB")}
              </span>
              <span className="text-sm text-muted-foreground">points</span>
            </div>
            <div className="flex flex-col gap-2">
              <Progress value={progress} aria-label={`Progress to ${LOYALTY.nextTier}`} />
              <p className="text-sm text-muted-foreground">
                {LOYALTY.pointsToNextTier.toLocaleString("en-GB")} points to {LOYALTY.nextTier} tier
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Last 10 orders</CardTitle>
          <CardDescription>Most recent first</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableCaption>The ten most recent orders for {CUSTOMER.name}.</TableCaption>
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
              {recentOrders.map((order) => {
                const status = STATUS_BADGE[order.status]
                const StatusIcon = status.icon
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell>{order.date}</TableCell>
                    <TableCell className="text-right">{order.items}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>
                        <StatusIcon aria-hidden="true" />
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{currency.format(order.total)}</TableCell>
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
          <CardDescription>Visible to the support team only. Never shown to the customer.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <label htmlFor="internal-note" className="text-sm font-medium text-foreground">
            Note for the support team
          </label>
          <Textarea
            id="internal-note"
            aria-describedby="internal-note-hint"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="For example: customer asked for a refund on order #1029 by post"
          />
          <p id="internal-note-hint" className="text-sm text-muted-foreground">
            Notes stay on this profile for the whole support team.
          </p>
        </CardContent>
        <CardFooter className="justify-end">
          <Button onClick={handleSaveNote} disabled={!noteChanged}>
            <Save aria-hidden="true" />
            Save note
          </Button>
        </CardFooter>
      </Card>

      <Toaster position="bottom-right" />
    </main>
  )
}
