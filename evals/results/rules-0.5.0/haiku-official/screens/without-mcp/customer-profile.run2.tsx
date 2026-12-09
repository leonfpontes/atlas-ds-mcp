import { useState } from "react"
import {
  CalendarDays,
  Crown,
  Mail,
  MapPin,
  Package,
  Phone,
  Save,
  StickyNote,
} from "lucide-react"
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
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

type OrderStatus = "delivered" | "shipped" | "processing" | "returned" | "cancelled"

type Order = {
  id: string
  placedAt: string
  itemCount: number
  totalCents: number
  status: OrderStatus
}

type InternalNote = {
  id: string
  author: string
  body: string
  createdAt: string
}

type LoyaltyTier = {
  name: string
  minPoints: number
}

const TIERS: LoyaltyTier[] = [
  { name: "Silver", minPoints: 0 },
  { name: "Gold", minPoints: 2500 },
  { name: "Platinum", minPoints: 6000 },
]

const CUSTOMER = {
  name: "Elena Brooks",
  customerId: "FM-204817",
  email: "elena.brooks@example.com",
  phone: "+1 (555) 014-2290",
  address: "418 Alder Street, Apt 3B, Portland, OR 97205",
  memberSince: "2019-03-14",
  loyaltyPoints: 4820,
  accountStatus: "Active",
}

const ORDERS: Order[] = [
  { id: "FM-88413", placedAt: "2025-05-28T17:42:00Z", itemCount: 14, totalCents: 8739, status: "delivered" },
  { id: "FM-88297", placedAt: "2025-05-21T09:15:00Z", itemCount: 6, totalCents: 3214, status: "delivered" },
  { id: "FM-88160", placedAt: "2025-05-14T18:03:00Z", itemCount: 22, totalCents: 12465, status: "returned" },
  { id: "FM-88042", placedAt: "2025-05-07T11:28:00Z", itemCount: 9, totalCents: 5102, status: "delivered" },
  { id: "FM-87911", placedAt: "2025-04-30T16:50:00Z", itemCount: 4, totalCents: 1876, status: "delivered" },
  { id: "FM-87785", placedAt: "2025-04-23T13:07:00Z", itemCount: 11, totalCents: 6540, status: "cancelled" },
  { id: "FM-87640", placedAt: "2025-04-16T08:44:00Z", itemCount: 17, totalCents: 9988, status: "delivered" },
  { id: "FM-87502", placedAt: "2025-04-09T19:21:00Z", itemCount: 7, totalCents: 4220, status: "delivered" },
  { id: "FM-87371", placedAt: "2025-04-02T12:36:00Z", itemCount: 12, totalCents: 7395, status: "delivered" },
  { id: "FM-87256", placedAt: "2025-03-26T10:02:00Z", itemCount: 5, totalCents: 2648, status: "delivered" },
]

const INITIAL_NOTES: InternalNote[] = [
  {
    id: "n1",
    author: "Dana R.",
    body: "Prefers contact by email. Allergic to tree nuts, flag substitutions on produce boxes.",
    createdAt: "2025-05-02T14:10:00Z",
  },
  {
    id: "n2",
    author: "Marcus T.",
    body: "Refund issued for FM-88160 damaged eggs. Credited to loyalty account.",
    createdAt: "2025-05-16T10:33:00Z",
  },
]

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  delivered: { label: "Delivered", variant: "secondary" },
  shipped: { label: "Shipped", variant: "default" },
  processing: { label: "Processing", variant: "outline" },
  returned: { label: "Returned", variant: "destructive" },
  cancelled: { label: "Cancelled", variant: "outline" },
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(iso),
  )
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso))
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export default function CustomerProfilePage() {
  const [notes, setNotes] = useState<InternalNote[]>(INITIAL_NOTES)
  const [draft, setDraft] = useState("")

  const currentTier =
    [...TIERS].reverse().find((tier) => CUSTOMER.loyaltyPoints >= tier.minPoints) ?? TIERS[0]
  const nextTier = TIERS.find((tier) => tier.minPoints > CUSTOMER.loyaltyPoints)
  const tierProgress = nextTier
    ? ((CUSTOMER.loyaltyPoints - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100
    : 100
  const pointsToNext = nextTier ? nextTier.minPoints - CUSTOMER.loyaltyPoints : 0

  const lifetimeSpendCents = ORDERS.filter((order) => order.status === "delivered").reduce(
    (sum, order) => sum + order.totalCents,
    0,
  )

  const trimmedDraft = draft.trim()

  function handleSaveNote() {
    if (!trimmedDraft) return

    const note: InternalNote = {
      id: `n-${Date.now()}`,
      author: "You",
      body: trimmedDraft,
      createdAt: new Date().toISOString(),
    }

    setNotes((previous) => [note, ...previous])
    setDraft("")
    toast.success("Internal note saved")
  }

  return (
    <div className="min-h-screen bg-background p-4 text-foreground md:p-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                {getInitials(CUSTOMER.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight">{CUSTOMER.name}</h1>
                <Badge variant="secondary">{CUSTOMER.accountStatus}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Customer ID {CUSTOMER.customerId} · Member since {formatDate(CUSTOMER.memberSince)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Mail className="size-4" />
              Email customer
            </Button>
            <Button size="sm">
              <Phone className="size-4" />
              Call
            </Button>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Contact details</CardTitle>
                <CardDescription>Used for order updates and receipts.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <a href={`mailto:${CUSTOMER.email}`} className="break-all hover:underline">
                    {CUSTOMER.email}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <a href={`tel:${CUSTOMER.phone.replace(/[^+\d]/g, "")}`} className="hover:underline">
                    {CUSTOMER.phone}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <span>{CUSTOMER.address}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="size-4 text-primary" />
                  Loyalty tier
                </CardTitle>
                <CardDescription>
                  {nextTier
                    ? `${pointsToNext.toLocaleString()} points until ${nextTier.name}`
                    : "Highest tier reached"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-semibold">{currentTier.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {CUSTOMER.loyaltyPoints.toLocaleString()} points
                    </p>
                  </div>
                  {nextTier && (
                    <p className="text-sm text-muted-foreground">Next: {nextTier.name}</p>
                  )}
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(tierProgress)}
                  aria-label="Progress to next loyalty tier"
                >
                  <div className="h-full rounded-full bg-primary" style={{ width: `${tierProgress}%` }} />
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Lifetime spend (last 10)</p>
                    <p className="font-medium">{formatCurrency(lifetimeSpendCents)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Orders shown</p>
                    <p className="font-medium">{ORDERS.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <StickyNote className="size-4" />
                  Internal notes
                </CardTitle>
                <CardDescription>Visible to support staff only.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Add a note for the support team..."
                    rows={3}
                    aria-label="New internal note"
                  />
                  <div className="flex justify-end">
                    <Button size="sm" onClick={handleSaveNote} disabled={!trimmedDraft}>
                      <Save className="size-4" />
                      Save note
                    </Button>
                  </div>
                </div>
                <Separator />
                <ul className="flex flex-col gap-4">
                  {notes.map((note) => (
                    <li key={note.id} className="flex flex-col gap-1 text-sm">
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">{note.author}</span>
                        <time dateTime={note.createdAt}>{formatDateTime(note.createdAt)}</time>
                      </div>
                      <p className="whitespace-pre-wrap">{note.body}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="size-4" />
                Recent orders
              </CardTitle>
              <CardDescription>The last 10 orders placed by this customer.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3.5" />
                        Placed
                      </span>
                    </TableHead>
                    <TableHead className="text-right">Items</TableHead>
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
                        <TableCell>
                          <time dateTime={order.placedAt}>{formatDate(order.placedAt)}</time>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{order.itemCount}</TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(order.totalCents)}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
