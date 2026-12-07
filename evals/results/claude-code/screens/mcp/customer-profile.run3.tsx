import { useId, useState } from "react"
import {
  Award,
  CircleCheck,
  CircleX,
  Mail,
  MapPin,
  Package,
  Phone,
  Save,
  Truck,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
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

type OrderStatus = "delivered" | "shipped" | "packing" | "cancelled"

const CUSTOMER = {
  name: "Elena Marsh",
  customerId: "FM-20417",
  memberSince: "2019-03-14",
  email: "elena.marsh@example.com",
  phone: "+44 117 496 0321",
  address: "14 Orchard Lane, Bristol BS1 4QT",
}

const LOYALTY = {
  tier: "Gold",
  points: 3420,
  nextTier: "Platinum",
  pointsForNextTier: 5000,
}

const INITIAL_NOTE =
  "Prefers delivery before 10:00. Spoke with the store about a delayed box in October; offered a 10% credit, accepted."

const CURRENCY = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
})

const ORDERS: {
  id: string
  date: string
  items: number
  status: OrderStatus
  totalPence: number
}[] = [
  { id: "#FM-88214", date: "2026-12-05", items: 6, status: "packing", totalPence: 8450 },
  { id: "#FM-88190", date: "2026-11-28", items: 3, status: "shipped", totalPence: 3215 },
  { id: "#FM-88143", date: "2026-11-21", items: 9, status: "delivered", totalPence: 12780 },
  { id: "#FM-88097", date: "2026-11-09", items: 2, status: "delivered", totalPence: 1995 },
  { id: "#FM-88052", date: "2026-10-30", items: 5, status: "cancelled", totalPence: 6640 },
  { id: "#FM-88011", date: "2026-10-16", items: 4, status: "delivered", totalPence: 4870 },
  { id: "#FM-87964", date: "2026-10-02", items: 7, status: "delivered", totalPence: 9325 },
  { id: "#FM-87920", date: "2026-09-18", items: 1, status: "delivered", totalPence: 760 },
  { id: "#FM-87871", date: "2026-09-04", items: 8, status: "delivered", totalPence: 10410 },
  { id: "#FM-87830", date: "2026-08-22", items: 3, status: "delivered", totalPence: 2880 },
]

const STATUS_DISPLAY: Record<
  OrderStatus,
  {
    label: string
    icon: typeof CircleCheck
    variant: "success" | "warning" | "info" | "destructive"
  }
> = {
  delivered: { label: "Delivered", icon: CircleCheck, variant: "success" },
  shipped: { label: "Shipped", icon: Truck, variant: "info" },
  packing: { label: "Packing", icon: Package, variant: "warning" },
  cancelled: { label: "Cancelled", icon: CircleX, variant: "destructive" },
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}

export default function CustomerProfilePage() {
  const noteId = useId()
  const noteHintId = useId()
  const [note, setNote] = useState(INITIAL_NOTE)

  const pointsPercent = Math.round(
    (LOYALTY.points / LOYALTY.pointsForNextTier) * 100
  )
  const pointsToNext = LOYALTY.pointsForNextTier - LOYALTY.points

  function handleSaveNote() {
    toast.success("Internal note saved", {
      description: `Note on ${CUSTOMER.name} (${CUSTOMER.customerId}) is up to date.`,
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">
            {CUSTOMER.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Customer {CUSTOMER.customerId} · Member since{" "}
            {formatDate(CUSTOMER.memberSince)}
          </p>
        </div>
        <Badge variant="warning">
          <TriangleAlert aria-hidden="true" />
          Example data
        </Badge>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Contact details</CardTitle>
              <CardDescription>Used for delivery updates and receipts.</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-4">
                <div className="flex gap-3">
                  <Mail
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <div className="flex flex-col">
                    <dt className="text-sm text-muted-foreground">Email</dt>
                    <dd className="text-sm">
                      <a
                        href={`mailto:${CUSTOMER.email}`}
                        className="text-primary underline-offset-4 hover:underline"
                      >
                        {CUSTOMER.email}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <div className="flex flex-col">
                    <dt className="text-sm text-muted-foreground">Phone</dt>
                    <dd className="text-sm">
                      <a
                        href={`tel:${CUSTOMER.phone.replace(/\s/g, "")}`}
                        className="text-primary underline-offset-4 hover:underline"
                      >
                        {CUSTOMER.phone}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <div className="flex flex-col">
                    <dt className="text-sm text-muted-foreground">Address</dt>
                    <dd className="text-sm">{CUSTOMER.address}</dd>
                  </div>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Loyalty</CardTitle>
              <CardDescription>Points toward the next tier.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <Badge variant="outline">
                  <Award aria-hidden="true" />
                  {LOYALTY.tier}
                </Badge>
              </div>
              <Progress
                value={pointsPercent}
                variant="neutral"
                aria-label={`${pointsPercent}% of the way to ${LOYALTY.nextTier}`}
              />
              <p className="text-sm text-muted-foreground">
                {LOYALTY.points.toLocaleString("en-GB")} of{" "}
                {LOYALTY.pointsForNextTier.toLocaleString("en-GB")} points to{" "}
                {LOYALTY.nextTier}, {pointsToNext.toLocaleString("en-GB")} to go.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Internal note</CardTitle>
              <CardDescription>Visible to the support team only.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor={noteId} className="text-sm font-medium text-foreground">
                  Note for the support team
                </label>
                <Textarea
                  id={noteId}
                  aria-describedby={noteHintId}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={4}
                />
                <p id={noteHintId} className="text-sm text-muted-foreground">
                  Customers never see this. Keep it factual and short.
                </p>
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSaveNote}>
                  <Save aria-hidden="true" />
                  Save note
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-2">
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
                  <TableHead className="text-right">Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ORDERS.map((order) => {
                  const status = STATUS_DISPLAY[order.status]
                  const StatusIcon = status.icon
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>{formatDate(order.date)}</TableCell>
                      <TableCell className="text-right">{order.items}</TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          <StatusIcon aria-hidden="true" />
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {CURRENCY.format(order.totalPence / 100)}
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
