import { useState } from "react"
import { Crown, Mail, Phone, MapPin, CalendarDays, ShoppingBag, Save, Package } from "lucide-react"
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
import { Textarea } from "@/components/ui/textarea"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type LoyaltyTier = "Bronze" | "Silver" | "Gold" | "Platinum"
type OrderStatus = "Delivered" | "Shipped" | "Processing" | "Cancelled" | "Refunded"

interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
  memberSince: string
  tier: LoyaltyTier
  points: number
  nextTierPoints: number | null
  lifetimeSpend: number
}

interface Order {
  id: string
  placedAt: string
  items: number
  total: number
  status: OrderStatus
}

interface InternalNote {
  id: string
  author: string
  body: string
  createdAt: string
}

const CUSTOMER: Customer = {
  id: "CUS-10482",
  name: "Amara Okafor",
  email: "amara.okafor@example.com",
  phone: "+44 7700 900182",
  address: "14 Birchwood Lane, Leeds LS6 2QT, United Kingdom",
  memberSince: "2021-03-14",
  tier: "Gold",
  points: 4180,
  nextTierPoints: 5000,
  lifetimeSpend: 2316.45,
}

const RECENT_ORDERS: Order[] = [
  { id: "FM-88421", placedAt: "2025-05-28", items: 6, total: 84.2, status: "Delivered" },
  { id: "FM-88305", placedAt: "2025-05-19", items: 3, total: 32.75, status: "Delivered" },
  { id: "FM-88190", placedAt: "2025-05-07", items: 12, total: 161.4, status: "Shipped" },
  { id: "FM-88044", placedAt: "2025-04-29", items: 4, total: 47.9, status: "Refunded" },
  { id: "FM-87976", placedAt: "2025-04-18", items: 8, total: 96.3, status: "Delivered" },
  { id: "FM-87812", placedAt: "2025-04-02", items: 2, total: 18.5, status: "Delivered" },
  { id: "FM-87690", placedAt: "2025-03-22", items: 5, total: 71.05, status: "Cancelled" },
  { id: "FM-87533", placedAt: "2025-03-11", items: 9, total: 122.6, status: "Delivered" },
  { id: "FM-87410", placedAt: "2025-02-25", items: 3, total: 39.99, status: "Delivered" },
  { id: "FM-87288", placedAt: "2025-02-08", items: 7, total: 88.4, status: "Delivered" },
]

const INITIAL_NOTES: InternalNote[] = [
  {
    id: "note-1",
    author: "Jordan (Tier 2)",
    body: "Customer prefers email over phone. Escalated delivery delay on FM-88044 and approved refund.",
    createdAt: "2025-04-30T10:14:00",
  },
]

const TIER_STYLES: Record<LoyaltyTier, string> = {
  Bronze: "bg-amber-700/15 text-amber-800 dark:text-amber-400",
  Silver: "bg-slate-400/20 text-slate-700 dark:text-slate-300",
  Gold: "bg-yellow-400/25 text-yellow-800 dark:text-yellow-300",
  Platinum: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
}

const STATUS_VARIANT: Record<OrderStatus, "default" | "secondary" | "destructive" | "outline"> = {
  Delivered: "secondary",
  Shipped: "default",
  Processing: "outline",
  Cancelled: "destructive",
  Refunded: "destructive",
}

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

export default function CustomerProfilePage() {
  const [notes, setNotes] = useState<InternalNote[]>(INITIAL_NOTES)
  const [draft, setDraft] = useState("")

  const progress =
    CUSTOMER.nextTierPoints === null
      ? 100
      : Math.min(100, Math.round((CUSTOMER.points / CUSTOMER.nextTierPoints) * 100))

  const pointsToNext =
    CUSTOMER.nextTierPoints === null ? 0 : Math.max(0, CUSTOMER.nextTierPoints - CUSTOMER.points)

  const handleSaveNote = () => {
    const body = draft.trim()
    if (!body) {
      toast.error("Write a note before saving.")
      return
    }

    setNotes((prev) => [
      {
        id: `note-${Date.now()}`,
        author: "You",
        body,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
    setDraft("")
    toast.success("Internal note saved.")
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            <AvatarFallback className="text-lg font-semibold">
              {initials(CUSTOMER.name)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{CUSTOMER.name}</h1>
              <Badge className={TIER_STYLES[CUSTOMER.tier]} variant="outline">
                <Crown className="mr-1 size-3" />
                {CUSTOMER.tier} member
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Customer ID {CUSTOMER.id} · Fernhill Market
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href={`mailto:${CUSTOMER.email}`}>
              <Mail className="mr-2 size-4" />
              Email
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href={`tel:${CUSTOMER.phone.replace(/\s/g, "")}`}>
              <Phone className="mr-2 size-4" />
              Call
            </a>
          </Button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Contact details</CardTitle>
              <CardDescription>Verified at sign-up</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="break-all">{CUSTOMER.email}</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span>{CUSTOMER.phone}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span>{CUSTOMER.address}</span>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span>Member since {formatDate(CUSTOMER.memberSince)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Loyalty</CardTitle>
              <CardDescription>
                {CUSTOMER.nextTierPoints === null
                  ? "Highest tier reached"
                  : `${pointsToNext.toLocaleString("en-GB")} points to next tier`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-semibold tabular-nums">
                    {CUSTOMER.points.toLocaleString("en-GB")}
                  </p>
                  <p className="text-xs text-muted-foreground">Points balance</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-medium tabular-nums">
                    {currency.format(CUSTOMER.lifetimeSpend)}
                  </p>
                  <p className="text-xs text-muted-foreground">Lifetime spend</p>
                </div>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                aria-label="Progress to next loyalty tier"
                className="h-2 w-full overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Internal notes</CardTitle>
              <CardDescription>Visible to support staff only</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="internal-note">Add a note</Label>
                <Textarea
                  id="internal-note"
                  placeholder="Summarise the interaction or leave a handover for the next agent…"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  rows={4}
                />
                <div className="flex justify-end">
                  <Button size="sm" onClick={handleSaveNote} disabled={!draft.trim()}>
                    <Save className="mr-2 size-4" />
                    Save note
                  </Button>
                </div>
              </div>

              <Separator />

              <ul className="space-y-3">
                {notes.map((note) => (
                  <li key={note.id} className="rounded-md border bg-muted/40 p-3 text-sm">
                    <p>{note.body}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {note.author} · {formatDateTime(note.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="size-5" />
              Recent orders
            </CardTitle>
            <CardDescription>Last 10 orders, newest first</CardDescription>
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
                {RECENT_ORDERS.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Package className="size-4 text-muted-foreground" />
                        {order.id}
                      </span>
                    </TableCell>
                    <TableCell>{formatDate(order.placedAt)}</TableCell>
                    <TableCell className="text-right tabular-nums">{order.items}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currency.format(order.total)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[order.status]}>{order.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
