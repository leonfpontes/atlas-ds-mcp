import { useState } from "react"
import {
  CircleCheck,
  CreditCard,
  MapPin,
  Printer,
  TriangleAlert,
  Undo2,
} from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
} from "@/components/ui/card"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"

type PaymentStatus = "paid" | "refunded"

type OrderItem = {
  id: string
  name: string
  detail: string
  quantity: number
  unitPriceCents: number
}

const ORDER = {
  number: "1042",
  placedAt: "12 May 2025, 18:42",
  customer: "Maya Lindqvist",
  payment: {
    method: "Visa ending 4242",
    status: "paid" as PaymentStatus,
  },
  deliveryFeeCents: 490,
  address: {
    name: "Maya Lindqvist",
    line1: "18 Birch Lane",
    line2: "Flat 3",
    city: "Portland",
    region: "OR",
    postcode: "97205",
    phone: "+1 503 555 0142",
    note: "Leave with the concierge if no one answers.",
  },
}

const ITEMS: OrderItem[] = [
  {
    id: "SKU-1181",
    name: "Organic oat milk",
    detail: "1 L, chilled",
    quantity: 2,
    unitPriceCents: 249,
  },
  {
    id: "SKU-2204",
    name: "Sourdough loaf",
    detail: "Country style, sliced",
    quantity: 1,
    unitPriceCents: 480,
  },
  {
    id: "SKU-3317",
    name: "Free-range eggs",
    detail: "Dozen, medium",
    quantity: 1,
    unitPriceCents: 560,
  },
  {
    id: "SKU-4032",
    name: "Gala apples",
    detail: "Loose, about 1 kg",
    quantity: 3,
    unitPriceCents: 320,
  },
  {
    id: "SKU-5590",
    name: "Dark roast coffee beans",
    detail: "250 g bag",
    quantity: 1,
    unitPriceCents: 890,
  },
]

const PAYMENT_BADGES: Record<
  PaymentStatus,
  { label: string; variant: "success" | "secondary"; icon: typeof CircleCheck }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  refunded: { label: "Refunded", variant: "secondary", icon: Undo2 },
}

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100
  )

export default function OrderDetailPage() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    ORDER.payment.status
  )
  const [refundOpen, setRefundOpen] = useState(false)

  const subtotalCents = ITEMS.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceCents,
    0
  )
  const totalCents = subtotalCents + ORDER.deliveryFeeCents
  const refundedCents = paymentStatus === "refunded" ? totalCents : 0

  const badge = PAYMENT_BADGES[paymentStatus]
  const BadgeIcon = badge.icon

  const handleRefund = () => {
    setPaymentStatus("refunded")
    setRefundOpen(false)
    toast.success(`Refunded ${money(totalCents)} to ${ORDER.payment.method}`)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              Order #{ORDER.number}
            </h1>
            <Badge variant={badge.variant}>
              <BadgeIcon />
              {badge.label}
            </Badge>
            <Badge variant="warning">
              <TriangleAlert />
              Example data
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Placed {ORDER.placedAt} by {ORDER.customer}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer />
            Print receipt
          </Button>

          <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
            <DialogTrigger asChild>
              <Button
                variant="destructive"
                disabled={paymentStatus === "refunded"}
              >
                <Undo2 />
                Refund order
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Refund order #{ORDER.number}?</DialogTitle>
                <DialogDescription>
                  The customer gets {money(totalCents)} back to{" "}
                  {ORDER.payment.method}. This can't be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep order</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleRefund}>
                  Refund {money(totalCents)}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {paymentStatus === "refunded" && (
        <Alert variant="success">
          <CircleCheck />
          <AlertTitle>Refund issued</AlertTitle>
          <AlertDescription>
            {money(refundedCents)} goes back to {ORDER.payment.method}. It can
            take 5 to 10 business days to appear.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Items</CardTitle>
            <CardDescription>
              {ITEMS.reduce((sum, item) => sum + item.quantity, 0)} units in
              this order
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit price</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ITEMS.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {item.detail} · {item.id}
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {money(item.unitPriceCents)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {money(item.quantity * item.unitPriceCents)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3}>Subtotal</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {money(subtotalCents)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3}>Delivery</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {money(ORDER.deliveryFeeCents)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="font-semibold">
                    Total
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {money(totalCents)}
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
              <CardAction>
                <Badge variant={badge.variant}>
                  <BadgeIcon />
                  {badge.label}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <CreditCard className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="text-sm">
                  <p className="font-medium">{ORDER.payment.method}</p>
                  <p className="text-muted-foreground">
                    {paymentStatus === "refunded"
                      ? `Refunded ${money(refundedCents)}`
                      : `Charged ${money(totalCents)}`}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <address className="space-y-0.5 text-sm not-italic">
                  <p className="font-medium">{ORDER.address.name}</p>
                  <p>{ORDER.address.line1}</p>
                  <p>{ORDER.address.line2}</p>
                  <p>
                    {ORDER.address.city}, {ORDER.address.region}{" "}
                    {ORDER.address.postcode}
                  </p>
                  <p className="text-muted-foreground">{ORDER.address.phone}</p>
                </address>
              </div>
              <p className="border-t border-border pt-3 text-sm text-muted-foreground">
                {ORDER.address.note}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Toaster />
    </main>
  )
}
