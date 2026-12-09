import { useState } from "react"
import {
  CircleCheck,
  CircleX,
  Copy,
  Crown,
  Mail,
  MapPin,
  Package,
  Phone,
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
import { Toaster } from "@/components/ui/sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded"

type Order = {
  id: string
  date: string
  items: number
  total: number
  status: OrderStatus
}

const CUSTOMER = {
  id: "FM-20417",
  name: "Eleanor Whitfield",
  memberSince: "2019-03-14",
  email: "eleanor.whitfield@example.com",
  phone: "+1 (555) 014-2286",
  address: ["18 Larch Court", "Ashford, OR 97520", "United States"],
  tier: "Gold",
  points: 1240,
  nextTier: "Platinum",
  nextTierPoints: 2000,
}

const INITIAL_NOTE =
  "Prefers delivery text alerts over email. Asked about the substitution policy for produce on 2026-11-18. Follow up before the holiday delivery window."

const ORDERS: Order[] = [
  { id: "#FM-10428", date: "2026-12-03", items: 14, total: 186.4, status: "packing" },
  { id: "#FM-10391", date: "2026-11-26", items: 9, total: 92.15, status: "shipped" },
  { id: "#FM-10377", date: "2026-11-18", items: 6, total: 48.7, status: "paid" },
  { id: "#FM-10352", date: "2026-11-04", items: 22, total: 241.0, status: "paid" },
  { id: "#FM-10339", date: "2026-10-27", items: 3, total: 21.9, status: "refunded" },
  { id: "#FM-10318", date: "2026-10-12", items: 11, total: 118.35, status: "paid" },
  { id: "#FM-10297", date: "2026-09-30", items: 8, total: 77.6, status: "paid" },
  { id: "#FM-10275", date: "2026-09-14", items: 17, total: 205.0, status: "paid" },
  { id: "#FM-10260", date: "2026-08-29", items: 5, total: 39.45, status: "paid" },
  { id: "#FM-10241", date: "2026-08-11", items: 12, total: 132.8, status: "paid" },
]

const STATUS_BADGE: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive"
    icon: typeof CircleCheck
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: CircleX },
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const formatDate = (iso: string, withDay = true) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: withDay ? "numeric" : undefined,
    year: "numeric",
    timeZone: "UTC",
  })

const formatPoints = (value: number) => value.toLocaleString("en-US")

export default function CustomerProfilePage() {
  const [note, setNote] = useState(INITIAL_NOTE)

  const handleCopyEmail = () => {
    navigator.clipboard
      .writeText(CUSTOMER.email)
      .then(() => toast.success("Email copied"))
      .catch(() => toast.error("Could not copy the email"))
  }

  const handleSaveNote = () => {
    toast.success(`Note saved to ${CUSTOMER.id}`)
  }

  const pointsToNext = CUSTOMER.nextTierPoints - CUSTOMER.points

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          Customers / {CUSTOMER.id}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{CUSTOMER.name}</h1>
          <Badge variant="secondary">
            <Crown aria-hidden="true" />
            {CUSTOMER.tier} member
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Customer since {formatDate(CUSTOMER.memberSince, false)}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact details</CardTitle>
              <CardAction>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Copy email address"
                  onClick={handleCopyEmail}
                >
                  <Copy aria-hidden="true" />
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-4 text-sm">
                <div className="flex gap-3">
                  <Mail
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <div className="flex flex-col">
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="break-all">{CUSTOMER.email}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <div className="flex flex-col">
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd>{CUSTOMER.phone}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <div className="flex flex-col">
                    <dt className="text-muted-foreground">Delivery address</dt>
                    <dd>
                      {CUSTOMER.address.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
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
              <CardDescription>
                {CUSTOMER.tier} tier, {formatPoints(CUSTOMER.points)} points
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Progress
                value={CUSTOMER.points}
                max={CUSTOMER.nextTierPoints}
                variant="neutral"
                aria-label={`${formatPoints(CUSTOMER.points)} of ${formatPoints(
                  CUSTOMER.nextTierPoints
                )} points toward ${CUSTOMER.nextTier}`}
              />
              <p className="text-sm text-muted-foreground">
                {formatPoints(pointsToNext)} points to {CUSTOMER.nextTier} (
                {formatPoints(CUSTOMER.nextTierPoints)} points)
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Last 10 orders</CardTitle>
              <CardDescription>
                Most recent first. Order data is example data.
              </CardDescription>
              <CardAction>
                <Badge variant="warning">Example data</Badge>
              </CardAction>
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
                    const StatusIcon = status.icon
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{formatDate(order.date)}</TableCell>
                        <TableCell>{order.items}</TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>
                            <StatusIcon aria-hidden="true" />
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {currency.format(order.total)}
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
              <CardDescription>
                Visible to the support team only. Customers never see this.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <label htmlFor="internal-note" className="text-sm font-medium">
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
                Keep it short and factual. The next agent reads this first.
              </p>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={handleSaveNote}>Save note</Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      <Toaster position="bottom-right" />
    </main>
  )
}
