import { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog"
import { CheckCircle2, Clock, CircleAlert, Undo2, Printer, MapPin, Package } from "lucide-react"
import { toast } from "sonner"

type PaymentStatus = "paid" | "pending" | "refunded"

type OrderItem = {
  id: string
  name: string
  sku: string
  quantity: number
  unitPriceCents: number
}

type Address = {
  name: string
  line1: string
  line2?: string
  city: string
  postcode: string
  country: string
}

type Order = {
  number: string
  placedOn: string
  customerEmail: string
  paymentStatus: PaymentStatus
  paymentMethod: string
  shippingCents: number
  taxCents: number
  items: OrderItem[]
  deliveryAddress: Address
}

const ORDER: Order = {
  number: "1042",
  placedOn: "2026-12-05",
  customerEmail: "maria.lopez@example.com",
  paymentStatus: "paid",
  paymentMethod: "Visa ending 4242",
  shippingCents: 500,
  taxCents: 640,
  items: [
    { id: "i1", name: "Sourdough loaf", sku: "BKR-001", quantity: 2, unitPriceCents: 450 },
    { id: "i2", name: "Organic free-range eggs (12)", sku: "DAI-114", quantity: 1, unitPriceCents: 575 },
    { id: "i3", name: "Wildflower honey, 340 g", sku: "PAN-032", quantity: 3, unitPriceCents: 690 },
    { id: "i4", name: "Oat milk, 1 L", sku: "DRK-207", quantity: 4, unitPriceCents: 210 },
  ],
  deliveryAddress: {
    name: "Maria Lopez",
    line1: "18 Fernhill Road",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS6 7AX",
    country: "United Kingdom",
  },
}

const CURRENCY = "GBP"

const PAYMENT_STATUS: Record<
  PaymentStatus,
  { label: string; variant: "success" | "warning" | "info"; icon: typeof CheckCircle2 }
> = {
  paid: { label: "Paid", variant: "success", icon: CheckCircle2 },
  pending: { label: "Payment pending", variant: "warning", icon: Clock },
  refunded: { label: "Refunded", variant: "info", icon: Undo2 },
}

function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: CURRENCY }).format(cents / 100)
}

export default function OrderDetailScreen() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(ORDER.paymentStatus)
  const [refundOpen, setRefundOpen] = useState(false)

  const subtotalCents = ORDER.items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0)
  const totalCents = subtotalCents + ORDER.shippingCents + ORDER.taxCents
  const status = PAYMENT_STATUS[paymentStatus]
  const StatusIcon = status.icon
  const canRefund = paymentStatus === "paid"
  const address = ORDER.deliveryAddress

  function handleRefund() {
    setPaymentStatus("refunded")
    setRefundOpen(false)
    toast.success(`Refunded ${formatMoney(totalCents)} for order #${ORDER.number}`)
  }

  function handlePrint() {
    window.print()
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <h1 className="text-2xl font-semibold">Order #{ORDER.number}</h1>
          <p className="text-sm text-muted-foreground">
            Placed on {ORDER.placedOn} by {ORDER.customerEmail}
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
                <Undo2 />
                Refund order
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Refund order #{ORDER.number}?</DialogTitle>
                <DialogDescription>
                  The customer gets {formatMoney(totalCents)} back to {ORDER.paymentMethod}. This can't be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep order</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleRefund}>
                  Refund {formatMoney(totalCents)}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {!canRefund && paymentStatus !== "refunded" && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CircleAlert className="size-4" />
          Refunds are available once the payment is paid.
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Items</CardTitle>
            <CardDescription>{ORDER.items.length} products in this order</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Line total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ORDER.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span>{item.name}</span>
                        <span className="text-xs text-muted-foreground">{item.sku}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">{formatMoney(item.unitPriceCents)}</TableCell>
                    <TableCell className="text-right">
                      {formatMoney(item.quantity * item.unitPriceCents)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3}>Subtotal</TableCell>
                  <TableCell className="text-right">{formatMoney(subtotalCents)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3}>Delivery</TableCell>
                  <TableCell className="text-right">{formatMoney(ORDER.shippingCents)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3}>Tax</TableCell>
                  <TableCell className="text-right">{formatMoney(ORDER.taxCents)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="font-semibold">Total</TableCell>
                  <TableCell className="text-right font-semibold">{formatMoney(totalCents)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
              <CardAction>
                <Badge variant={status.variant}>
                  <StatusIcon />
                  {status.label}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Method</p>
              <p>{ORDER.paymentMethod}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery address</CardTitle>
            </CardHeader>
            <CardContent>
              <address className="flex items-start gap-2 not-italic">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="flex flex-col">
                  <span>{address.name}</span>
                  <span>{address.line1}</span>
                  {address.line2 && <span>{address.line2}</span>}
                  <span>{address.city}</span>
                  <span>{address.postcode}</span>
                  <span>{address.country}</span>
                </span>
              </address>
            </CardContent>
            <CardFooter className="text-sm text-muted-foreground">
              <Package className="mr-2 size-4" />
              Packed and ready for dispatch
            </CardFooter>
          </Card>
        </div>
      </div>
    </main>
  )
}
