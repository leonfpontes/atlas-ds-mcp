import { useState, type ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  CircleCheck,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Printer,
  RotateCcw,
} from "lucide-react"
import { toast } from "sonner"

type PaymentStatus = "paid" | "pending" | "refunded"

const ORDER = {
  id: "1042",
  store: "Fernhill Market",
  placedOn: "2026-12-05",
  paymentStatus: "paid" as PaymentStatus,
  currency: "USD",
  shippingCents: 500,
  taxCents: 620,
  items: [
    { id: "sku-1", name: "Free-range eggs, 12 pack", quantity: 2, unitPriceCents: 480 },
    { id: "sku-2", name: "Sourdough loaf, sliced", quantity: 1, unitPriceCents: 575 },
    { id: "sku-3", name: "Wildflower honey, 340 g", quantity: 1, unitPriceCents: 1290 },
    { id: "sku-4", name: "Oat milk, 1 L", quantity: 3, unitPriceCents: 325 },
  ],
  deliveryAddress: {
    name: "Alex Morgan",
    line1: "18 Birch Lane",
    line2: "Flat 3",
    city: "Fernhill",
    postcode: "FH4 2QR",
    country: "United Kingdom",
  },
  payment: {
    method: "Visa ending 4242",
    capturedOn: "2026-12-05",
  },
}

const PAYMENT_BADGE: Record<
  PaymentStatus,
  { label: string; variant: "success" | "warning" | "info"; icon: ReactNode }
> = {
  paid: { label: "Paid", variant: "success", icon: <CircleCheck /> },
  pending: { label: "Payment pending", variant: "warning", icon: <Clock /> },
  refunded: { label: "Refunded", variant: "info", icon: <RotateCcw /> },
}

function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
  }).format(cents / 100)
}

export default function OrderDetailScreen() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    ORDER.paymentStatus,
  )
  const [refundOpen, setRefundOpen] = useState(false)

  const subtotalCents = ORDER.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceCents,
    0,
  )
  const totalCents = subtotalCents + ORDER.shippingCents + ORDER.taxCents
  const badge = PAYMENT_BADGE[paymentStatus]
  const canRefund = paymentStatus === "paid"

  function handleRefund() {
    setPaymentStatus("refunded")
    setRefundOpen(false)
    toast.success(
      `Refunded ${formatMoney(totalCents, ORDER.currency)} for order #${ORDER.id}`,
    )
  }

  function handlePrint() {
    window.print()
  }

  const address = ORDER.deliveryAddress

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{ORDER.store}</p>
          <h1 className="text-2xl font-semibold">Order #{ORDER.id}</h1>
          <p className="text-sm text-muted-foreground">
            Placed on {ORDER.placedOn}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer />
            Print receipt
          </Button>

          <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" disabled={!canRefund}>
                <RotateCcw />
                {canRefund
                  ? `Refund ${formatMoney(totalCents, ORDER.currency)}`
                  : "Already refunded"}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Refund order #{ORDER.id}?</DialogTitle>
                <DialogDescription>
                  The customer gets {formatMoney(totalCents, ORDER.currency)}{" "}
                  back to their {ORDER.payment.method}. This can't be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep order</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleRefund}>
                  Refund {formatMoney(totalCents, ORDER.currency)}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="size-4" />
              Delivery address
            </CardTitle>
            <CardDescription>Where this order was sent</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-sm">
            <p className="font-medium">{address.name}</p>
            <p>{address.line1}</p>
            <p>{address.line2}</p>
            <p>{address.city}</p>
            <p>{address.postcode}</p>
            <p>{address.country}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="size-4" />
              Payment
            </CardTitle>
            <CardDescription>{ORDER.payment.method}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Status</span>
              <Badge variant={badge.variant}>
                {badge.icon}
                {badge.label}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Captured on</span>
              <span>{ORDER.payment.capturedOn}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="size-4" />
            Items
          </CardTitle>
          <CardDescription>
            {ORDER.items.length} products in this order
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Line total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ORDER.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">
                    {formatMoney(item.unitPriceCents, ORDER.currency)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatMoney(
                      item.quantity * item.unitPriceCents,
                      ORDER.currency,
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={3} className="text-right text-muted-foreground">
                  Subtotal
                </TableCell>
                <TableCell className="text-right">
                  {formatMoney(subtotalCents, ORDER.currency)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} className="text-right text-muted-foreground">
                  Delivery
                </TableCell>
                <TableCell className="text-right">
                  {formatMoney(ORDER.shippingCents, ORDER.currency)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} className="text-right text-muted-foreground">
                  Tax
                </TableCell>
                <TableCell className="text-right">
                  {formatMoney(ORDER.taxCents, ORDER.currency)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} className="text-right font-semibold">
                  Total
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {formatMoney(totalCents, ORDER.currency)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
