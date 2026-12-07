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
  Truck,
  Undo2,
} from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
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
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

type OrderStatus = "delivered" | "shipped" | "packing" | "refunded" | "cancelled"

type Order = {
  id: string
  date: string
  items: number
  status: OrderStatus
  total: string
}

const CUSTOMER = {
  name: "Elena Marsh",
  customerId: "FM-20417",
  email: "elena.marsh@example.com",
  phone: "+1 (555) 014-2290",
  address: "58 Alder Lane, Portland, OR 97209",
  memberSince: "March 2019",
  preferredChannel: "Email",
  tier: "Gold",
  points: 1840,
  nextTier: "Platinum",
  pointsForNextTier: 2500,
}

const ORDERS: Order[] = [
  { id: "#1048", date: "12 Jun 2025", items: 6, status: "delivered", total: "$84.00" },
  { id: "#1047", date: "09 Jun 2025", items: 2, status: "shipped", total: "$23.50" },
  { id: "#1045", date: "03 Jun 2025", items: 11, status: "delivered", total: "$156.75" },
  { id: "#1041", date: "28 May 2025", items: 4, status: "refunded", total: "$41.20" },
  { id: "#1039", date: "22 May 2025", items: 3, status: "delivered", total: "$37.90" },
  { id: "#1036", date: "15 May 2025", items: 8, status: "delivered", total: "$112.40" },
  { id: "#1033", date: "08 May 2025", items: 1, status: "cancelled", total: "$9.99" },
  { id: "#1030", date: "01 May 2025", items: 5, status: "delivered", total: "$68.30" },
  { id: "#1027", date: "24 Apr 2025", items: 7, status: "delivered", total: "$95.15" },
  { id: "#1024", date: "17 Apr 2025", items: 2, status: "delivered", total: "$18.60" },
]

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; variant: "success" | "info" | "secondary" | "outline" | "destructive"; icon: typeof CircleCheck }
> = {
  delivered: { label: "Delivered", variant: "success", icon: CircleCheck },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  packing: { label: "Packing", variant: "secondary", icon: Package },
  refunded: { label: "Refunded", variant: "outline", icon: Undo2 },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

export default function CustomerProfilePage() {
  const [note, setNote] = useState("")
  const [savedNote, setSavedNote] = useState<string | null>(null)

  const progressValue = Math.round((CUSTOMER.points / CUSTOMER.pointsForNextTier) * 100)
  const pointsLeft = CUSTOMER.pointsForNextTier - CUSTOMER.points

  function handleSaveNote() {
    const trimmed = note.trim()
    if (!trimmed) {
      toast.error("Write a note before saving")
      return
    }
    setSavedNote(trimmed)
    setNote("")
    toast.success("Note saved")
  }

  function handleCopyEmail() {
    navigator.clipboard
      ?.writeText(CUSTOMER.email)
      .then(() => toast.success("Email copied"))
      .catch(() => toast.error("Could not copy the email"))
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#customers">Customers</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{CUSTOMER.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold text-foreground">{CUSTOMER.name}</h1>
              <Badge variant="info">
                <Award aria-hidden="true" />
                {CUSTOMER.tier} member
              </Badge>
              <Badge variant="warning">Example data</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Customer ID {CUSTOMER.customerId} · Member since {CUSTOMER.memberSince}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <a href={`mailto:${CUSTOMER.email}`}>
                <Mail aria-hidden="true" />
                Email customer
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href={`tel:${CUSTOMER.phone.replace(/[^+\d]/g, "")}`}>
                <Phone aria-hidden="true" />
                Call customer
              </a>
            </Button>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact details</CardTitle>
                <CardDescription>Used for order and delivery updates</CardDescription>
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
                <dl className="grid gap-4 text-sm">
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="flex items-center gap-2 break-all">
                      <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      {CUSTOMER.email}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="flex items-center gap-2">
                      <Phone className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      {CUSTOMER.phone}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Delivery address</dt>
                    <dd className="flex items-center gap-2">
                      <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      {CUSTOMER.address}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Preferred channel</dt>
                    <dd>{CUSTOMER.preferredChannel}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Loyalty tier</CardTitle>
                <CardDescription>
                  {CUSTOMER.tier} tier, {CUSTOMER.points.toLocaleString("en-US")} points
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Progress
                  value={progressValue}
                  variant="neutral"
                  aria-label={`${progressValue}% of the way to ${CUSTOMER.nextTier}`}
                />
                <p className="text-sm text-muted-foreground">
                  {pointsLeft.toLocaleString("en-US")} points to {CUSTOMER.nextTier} (
                  {CUSTOMER.pointsForNextTier.toLocaleString("en-US")} needed)
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-2">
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
                          <TableCell>{order.date}</TableCell>
                          <TableCell className="text-right">{order.items}</TableCell>
                          <TableCell>
                            <Badge variant={status.variant}>
                              <StatusIcon aria-hidden="true" />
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
                <CardDescription>Visible to the support team only</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {savedNote && (
                  <div className="flex flex-col gap-1 rounded-md border border-border bg-muted p-3 text-sm">
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="size-4" aria-hidden="true" />
                      Latest note
                    </p>
                    <p className="whitespace-pre-wrap">{savedNote}</p>
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <label htmlFor="internal-note" className="text-sm font-medium">
                    Add a note
                  </label>
                  <Textarea
                    id="internal-note"
                    aria-describedby="internal-note-hint"
                    placeholder="For example: customer prefers morning deliveries"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                  />
                  <p id="internal-note-hint" className="text-sm text-muted-foreground">
                    Notes are not shared with the customer.
                  </p>
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button onClick={handleSaveNote}>Save note</Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
      <Toaster />
    </main>
  )
}
