import { useState } from "react"
import { Crown, Mail, MapPin, Package, Phone, Send, StickyNote } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

type OrderStatus = "processing" | "shipped" | "delivered" | "refunded"

type Order = {
  id: string
  placedAt: string
  items: number
  total: number
  status: OrderStatus
}

type InternalNote = {
  id: string
  author: string
  body: string
  createdAt: string
}

const CUSTOMER = {
  id: "CUS-10482",
  name: "Amara Okonkwo",
  initials: "AO",
  email: "amara.okonkwo@example.com",
  phone: "+1 (555) 014-2290",
  address: "218 Birch Lane, Portland, OR 97209",
  memberSince: "2019-03-14T00:00:00Z",
  preferredStore: "Fernhill Market — Eastside",
  loyaltyPoints: 3420,
  tiers: [
    { name: "Silver", minPoints: 0 },
    { name: "Gold", minPoints: 2500 },
    { name: "Platinum", minPoints: 5000 },
  ],
}

const ORDERS: Order[] = [
  { id: "FM-88421", placedAt: "2025-05-28T14:12:00Z", items: 6, total: 84.5, status: "delivered" },
  { id: "FM-88317", placedAt: "2025-05-19T09:40:00Z", items: 3, total: 31.2, status: "delivered" },
  { id: "FM-88290", placedAt: "2025-05-14T18:05:00Z", items: 12, total: 146.9, status: "refunded" },
  { id: "FM-88104", placedAt: "2025-05-02T11:22:00Z", items: 4, total: 52.75, status: "delivered" },
  { id: "FM-88012", placedAt: "2025-04-26T16:48:00Z", items: 8, total: 97.3, status: "delivered" },
  { id: "FM-87950", placedAt: "2025-04-18T10:15:00Z", items: 2, total: 18.4, status: "delivered" },
  { id: "FM-87811", placedAt: "2025-04-09T13:30:00Z", items: 9, total: 121.6, status: "delivered" },
  { id: "FM-87702", placedAt: "2025-03-29T08:55:00Z", items: 5, total: 66.05, status: "delivered" },
  { id: "FM-87634", placedAt: "2025-03-21T19:20:00Z", items: 7, total: 90.0, status: "delivered" },
  { id: "FM-87501", placedAt: "2025-03-11T12:10:00Z", items: 3, total: 27.85, status: "delivered" },
]

const INITIAL_NOTES: InternalNote[] = [
  {
    id: "note-1",
    author: "Jordan Lee",
    body: "Customer prefers email over phone. Confirmed delivery address change for FM-88421.",
    createdAt: "2025-05-29T15:02:00Z",
  },
  {
    id: "note-2",
    author: "Priya Shah",
    body: "Refund on FM-88290 approved for damaged dairy items. Credited to original payment method.",
    createdAt: "2025-05-15T10:44:00Z",
  },
]

const CURRENT_AGENT = "Support Agent"

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })

const STATUS_BADGE: Record<OrderStatus, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  processing: { label: "Processing", variant: "default" },
  shipped: { label: "Shipped", variant: "outline" },
  delivered: { label: "Delivered", variant: "secondary" },
  refunded: { label: "Refunded", variant: "destructive" },
}

function getTierProgress(points: number, tiers: typeof CUSTOMER.tiers) {
  const currentIndex = tiers.reduce((acc, tier, index) => (points >= tier.minPoints ? index : acc), 0)
  const current = tiers[currentIndex]
  const next = tiers[currentIndex + 1]

  if (!next) {
    return { current, next: undefined, percent: 100, remaining: 0 }
  }

  const span = next.minPoints - current.minPoints
  const earned = points - current.minPoints
  return {
    current,
    next,
    percent: Math.min(100, Math.round((earned / span) * 100)),
    remaining: next.minPoints - points,
  }
}

export default function CustomerProfilePage() {
  const [notes, setNotes] = useState<InternalNote[]>(INITIAL_NOTES)
  const [draft, setDraft] = useState("")

  const recentOrders = [...ORDERS]
    .sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime())
    .slice(0, 10)

  const lifetimeSpend = ORDERS.filter((o) => o.status !== "refunded").reduce((sum, o) => sum + o.total, 0)
  const tier = getTierProgress(CUSTOMER.loyaltyPoints, CUSTOMER.tiers)

  const handleSaveNote = () => {
    const body = draft.trim()
    if (!body) {
      toast.error("Write a note before saving.")
      return
    }

    const note: InternalNote = {
      id: `note-${crypto.randomUUID()}`,
      author: CURRENT_AGENT,
      body,
      createdAt: new Date().toISOString(),
    }

    setNotes((prev) => [note, ...prev])
    setDraft("")
    toast.success("Internal note saved")
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar className="size-16">
          <AvatarFallback className="text-lg font-semibold">{CUSTOMER.initials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{CUSTOMER.name}</h1>
            <Badge variant="secondary" className="gap-1">
              <Crown aria-hidden="true" className="size-3" />
              {tier.current.name}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Customer ID {CUSTOMER.id} · Member since {shortDate(CUSTOMER.memberSince)}
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Contact details</CardTitle>
              <CardDescription>Preferred store: {CUSTOMER.preferredStore}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail aria-hidden="true" className="mt-0.5 size-4 text-muted-foreground" />
                <a href={`mailto:${CUSTOMER.email}`} className="break-all text-foreground underline-offset-4 hover:underline">
                  {CUSTOMER.email}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Phone aria-hidden="true" className="mt-0.5 size-4 text-muted-foreground" />
                <a href={`tel:${CUSTOMER.phone.replace(/[^\d+]/g, "")}`} className="text-foreground underline-offset-4 hover:underline">
                  {CUSTOMER.phone}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 text-muted-foreground" />
                <span className="text-foreground">{CUSTOMER.address}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Loyalty</CardTitle>
              <CardDescription>
                {CUSTOMER.loyaltyPoints.toLocaleString("en-US")} points · {currency.format(lifetimeSpend)} lifetime spend
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">{tier.current.name}</span>
                {tier.next ? (
                  <span className="text-muted-foreground">
                    {tier.remaining.toLocaleString("en-US")} pts to {tier.next.name}
                  </span>
                ) : (
                  <span className="text-muted-foreground">Highest tier</span>
                )}
              </div>
              <div
                role="progressbar"
                aria-label={tier.next ? `Progress to ${tier.next.name}` : "Highest loyalty tier reached"}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={tier.percent}
                className="h-2 w-full overflow-hidden rounded-full bg-muted"
              >
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${tier.percent}%` }} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <StickyNote aria-hidden="true" className="size-4" />
                Internal notes
              </CardTitle>
              <CardDescription>Visible to support staff only. Not shared with the customer.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <form
                className="flex flex-col gap-3"
                onSubmit={(event) => {
                  event.preventDefault()
                  handleSaveNote()
                }}
              >
                <Label htmlFor="internal-note">Add a note</Label>
                <Textarea
                  id="internal-note"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                      event.preventDefault()
                      handleSaveNote()
                    }
                  }}
                  placeholder="Summarise the interaction or next step…"
                  rows={3}
                  maxLength={1000}
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{draft.length}/1000 · Ctrl/⌘ + Enter to save</span>
                  <Button type="submit" size="sm" disabled={!draft.trim()}>
                    <Send aria-hidden="true" className="size-4" />
                    Save note
                  </Button>
                </div>
              </form>

              <Separator />

              <ul className="flex flex-col gap-4">
                {notes.map((note) => (
                  <li key={note.id} className="flex flex-col gap-1 text-sm">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{note.author}</span>
                      <time dateTime={note.createdAt}>{dateTime(note.createdAt)}</time>
                    </div>
                    <p className="whitespace-pre-wrap text-foreground">{note.body}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package aria-hidden="true" className="size-4" />
              Recent orders
            </CardTitle>
            <CardDescription>Last {recentOrders.length} orders, newest first.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Placed</TableHead>
                  <TableHead className="text-right">Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order) => {
                  const status = STATUS_BADGE[order.status]
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>
                        <time dateTime={order.placedAt}>{shortDate(order.placedAt)}</time>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{order.items}</TableCell>
                      <TableCell className="text-right tabular-nums">{currency.format(order.total)}</TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
