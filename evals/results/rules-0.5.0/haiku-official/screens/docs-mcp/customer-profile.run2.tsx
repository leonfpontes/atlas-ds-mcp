import { useState, type FormEvent } from "react"
import {
  Award,
  CalendarDays,
  CircleCheck,
  CircleX,
  Clock,
  Mail,
  MapPin,
  Package,
  Phone,
  StickyNote,
  Truck,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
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
import { Textarea } from "@/components/ui/textarea"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type OrderStatus = "Delivered" | "Shipped" | "Packing" | "Cancelled"

type Order = {
  id: string
  date: string
  items: number
  status: OrderStatus
  total: string
}

type Note = {
  id: number
  author: string
  time: string
  body: string
}

const CUSTOMER = {
  name: "Maya Okafor",
  customerId: "CUS-20417",
  email: "maya.okafor@example.com",
  phone: "+1 (555) 014-2290",
  address: "128 Alder Street, Apt 4B, Portland, OR 97209",
  memberSince: "March 2019",
  preferredStore: "Fernhill Market, Alder Street",
  tier: "Gold",
  points: 1240,
  nextTier: "Platinum",
  nextTierPoints: 2000,
}

const ORDERS: Order[] = [
  { id: "#1048", date: "14 Jun 2025", items: 6, status: "Shipped", total: "$128.40" },
  { id: "#1042", date: "09 Jun 2025", items: 3, status: "Delivered", total: "$84.00" },
  { id: "#1039", date: "02 Jun 2025", items: 12, status: "Delivered", total: "$213.75" },
  { id: "#1031", date: "27 May 2025", items: 2, status: "Cancelled", total: "$19.90" },
  { id: "#1027", date: "21 May 2025", items: 5, status: "Delivered", total: "$66.20" },
  { id: "#1022", date: "15 May 2025", items: 8, status: "Delivered", total: "$142.05" },
  { id: "#1018", date: "08 May 2025", items: 4, status: "Delivered", total: "$57.35" },
  { id: "#1013", date: "29 Apr 2025", items: 9, status: "Delivered", total: "$174.60" },
  { id: "#1009", date: "18 Apr 2025", items: 1, status: "Delivered", total: "$12.49" },
  { id: "#1004", date: "06 Apr 2025", items: 7, status: "Delivered", total: "$98.10" },
]

const INITIAL_NOTES: Note[] = [
  {
    id: 1,
    author: "Jordan Lee",
    time: "12 Jun 2025, 16:40",
    body: "Customer asked for delivery after 6 pm on weekdays. Added to the delivery profile.",
  },
  {
    id: 2,
    author: "Priya Shah",
    time: "28 May 2025, 10:15",
    body: "Order #1031 cancelled at the customer's request. Refund issued to the original card.",
  },
]

const STATUS_CONFIG: Record<
  OrderStatus,
  {
    variant: "success" | "info" | "warning" | "destructive"
    icon: React.ComponentType<{ className?: string }>
  }
> = {
  Delivered: { variant: "success", icon: CircleCheck },
  Shipped: { variant: "info", icon: Truck },
  Packing: { variant: "warning", icon: Package },
  Cancelled: { variant: "destructive", icon: CircleX },
}

export default function CustomerProfilePage() {
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES)
  const [draft, setDraft] = useState("")
  const [error, setError] = useState<string | null>(null)

  const pointsToNext = CUSTOMER.nextTierPoints - CUSTOMER.points
  const tierProgress = Math.round((CUSTOMER.points / CUSTOMER.nextTierPoints) * 100)

  function handleSaveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = draft.trim()

    if (body.length === 0) {
      setError("Write a note before saving.")
      return
    }

    setNotes((current) => [
      {
        id: Date.now(),
        author: "You",
        time: "Just now",
        body,
      },
      ...current,
    ])
    setDraft("")
    setError(null)
    toast.success("Note saved")
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Toaster />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Customers</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{CUSTOMER.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <header className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight">{CUSTOMER.name}</h1>
              <Badge variant="info">
                <Award />
                {CUSTOMER.tier} tier
              </Badge>
              <Badge variant="warning">
                <TriangleAlert />
                Example data
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Customer {CUSTOMER.customerId} · Member since {CUSTOMER.memberSince}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline">
              <Mail />
              Email customer
            </Button>
            <Button variant="outline">
              <Phone />
              Call customer
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Contact details</CardTitle>
                <CardDescription>Used for order and delivery updates.</CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 gap-4 text-sm">
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="flex items-center gap-2 font-medium">
                      <Mail className="size-4 text-muted-foreground" aria-hidden="true" />
                      {CUSTOMER.email}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="flex items-center gap-2 font-medium">
                      <Phone className="size-4 text-muted-foreground" aria-hidden="true" />
                      {CUSTOMER.phone}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Delivery address</dt>
                    <dd className="flex items-center gap-2 font-medium">
                      <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      {CUSTOMER.address}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Preferred store</dt>
                    <dd className="flex items-center gap-2 font-medium">
                      <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
                      {CUSTOMER.preferredStore}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Loyalty</CardTitle>
                <CardDescription>
                  {CUSTOMER.tier} tier with {CUSTOMER.points.toLocaleString("en-US")} points.
                </CardDescription>
                <CardAction>
                  <Badge variant="info">
                    <Award />
                    {CUSTOMER.tier}
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium">
                    {pointsToNext.toLocaleString("en-US")} points to {CUSTOMER.nextTier}
                  </span>
                  <span className="text-muted-foreground">{tierProgress}%</span>
                </div>
                <Progress
                  value={tierProgress}
                  variant="neutral"
                  aria-label={`${tierProgress}% of the way to ${CUSTOMER.nextTier}`}
                />
                <p className="text-sm text-muted-foreground">
                  {CUSTOMER.points.toLocaleString("en-US")} of{" "}
                  {CUSTOMER.nextTierPoints.toLocaleString("en-US")} points
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Internal notes</CardTitle>
                <CardDescription>Visible to the support team only.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <form onSubmit={handleSaveNote} noValidate className="flex flex-col gap-3">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="internal-note" className="text-sm font-medium">
                      Add a note
                    </label>
                    <Textarea
                      id="internal-note"
                      rows={3}
                      value={draft}
                      onChange={(event) => {
                        setDraft(event.target.value)
                        if (error) setError(null)
                      }}
                      placeholder="For example: prefers SMS over email for delivery updates"
                      aria-invalid={error !== null}
                      aria-describedby={error ? "internal-note-error" : "internal-note-hint"}
                    />
                    {error ? (
                      <p id="internal-note-error" className="text-sm text-destructive">
                        {error}
                      </p>
                    ) : (
                      <p id="internal-note-hint" className="text-sm text-muted-foreground">
                        Agents read this before they contact the customer.
                      </p>
                    )}
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit">
                      <StickyNote />
                      Save note
                    </Button>
                  </div>
                </form>

                <ul className="flex flex-col divide-y divide-border">
                  {notes.map((note) => (
                    <li key={note.id} className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0">
                      <p className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-medium">{note.author}</span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="size-3.5" aria-hidden="true" />
                          {note.time}
                        </span>
                      </p>
                      <p className="text-sm">{note.body}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card className="lg:col-span-2">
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
                    <TableHead>Items</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ORDERS.map((order) => {
                    const config = STATUS_CONFIG[order.status]
                    const StatusIcon = config.icon
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{order.date}</TableCell>
                        <TableCell>{order.items}</TableCell>
                        <TableCell>
                          <Badge variant={config.variant}>
                            <StatusIcon />
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{order.total}</TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="justify-between text-sm text-muted-foreground">
              <span>Showing 10 of {CUSTOMER.points > 0 ? "42" : "0"} orders</span>
              <Button variant="ghost">View all orders</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </main>
  )
}
