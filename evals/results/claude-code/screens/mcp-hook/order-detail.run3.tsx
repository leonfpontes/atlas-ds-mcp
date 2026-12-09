import { useState } from "react"
import { CircleAlert, CircleCheck, Clock, CreditCard, MapPin, Printer, RotateCcw, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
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
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type PaymentStatus = "paid" | "pending" | "refunded"

const ORDER = {
  number: "1042",
  placedOn: "2026-12-05T14:32:00",
  customer: "Maria Okafor",
  deliveryAddress: {
    line1: "18 Birch Lane",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS6 7QP",
    country: "United Kingdom",
  },
  paymentMethod: "Visa ending in 4242",
  paymentStatus: "paid" as PaymentStatus,
  currency: "GBP",
  items: [
    { id: "sku-1", name: "Sourdough loaf, wholemeal", quantity: 2, unitPrice: 4.5 },
    { id: "sku-2", name: "Free-range eggs, dozen", quantity: 1, unitPrice: 3.2 },
    { id: "sku-3", name: "Fernhill apple juice, 1 L", quantity: 3, unitPrice: 2.4 },
    { id: "sku-4", name: "Aged cheddar, 250 g", quantity: 1, unitPrice: 5.75 },
  ],
  deliveryFee: 3.5,
  tax: 4.1,
}

const PAYMENT_STATUS: Record<
  PaymentStatus,
  { label: string; variant: "success" | "warning" | "info"; icon: typeof CircleCheck }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  pending: { label: "Pending", variant: "warning", icon: Clock },
  refunded: { label: "Refunded", variant: "info", icon: Undo2 },
}

const currencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: ORDER.currency,
})

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

export default function OrderDetailScreen() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(ORDER.paymentStatus)
  const [refundDialogOpen, setRefundDialogOpen] = useState(false)

  const itemsSubtotal = ORDER.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  )
  const orderTotal = itemsSubtotal + ORDER.deliveryFee + ORDER.tax

  const status = PAYMENT_STATUS[paymentStatus]
  const StatusIcon = status.icon
  const canRefund = paymentStatus === "paid"

  function handleRefund() {
    setPaymentStatus("refunded")
    setRefundDialogOpen(false)
    toast.success(`Refunded ${currencyFormatter.format(orderTotal)} for order #${ORDER.number}`)
  }

  function handlePrint() {
    window.print()
  }

  const address = ORDER.deliveryAddress

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Order #{ORDER.number}</h1>
          <p className="text-sm text-muted-foreground">
            Placed {dateFormatter.format(new Date(ORDER.placedOn))} by {ORDER.customer}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer />
            Print receipt
          </Button>
          <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" disabled={!canRefund}>
                <RotateCcw />
                Refund order
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Refund order #{ORDER.number}?</DialogTitle>
                <DialogDescription>
                  The customer gets {currencyFormatter.format(orderTotal)} back to their{" "}
                  {ORDER.paymentMethod.toLowerCase()}. This can't be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep order</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleRefund}>
                  Refund {currencyFormatter.format(orderTotal)}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {paymentStatus === "refunded" && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CircleAlert className="size-4" aria-hidden="true" />
          This order has been refunded. Refunds can't be reversed.
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
          <CardDescription>Quantity and price for each item in this order.</CardDescription>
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
                    {currencyFormatter.format(item.unitPrice)}
                  </TableCell>
                  <TableCell className="text-right">
                    {currencyFormatter.format(item.quantity * item.unitPrice)}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3} className="text-right text-muted-foreground">
                  Items subtotal
                </TableCell>
                <TableCell className="text-right">{currencyFormatter.format(itemsSubtotal)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} className="text-right text-muted-foreground">
                  Delivery
                </TableCell>
                <TableCell className="text-right">
                  {currencyFormatter.format(ORDER.deliveryFee)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} className="text-right text-muted-foreground">
                  Tax
                </TableCell>
                <TableCell className="text-right">{currencyFormatter.format(ORDER.tax)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} className="text-right font-semibold">
                  Total
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {currencyFormatter.format(orderTotal)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="size-4" aria-hidden="true" />
              Delivery address
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-sm">
            <p className="text-foreground">{ORDER.customer}</p>
            <p className="text-muted-foreground">{address.line1}</p>
            {address.line2 && <p className="text-muted-foreground">{address.line2}</p>}
            <p className="text-muted-foreground">{address.city}</p>
            <p className="text-muted-foreground">{address.postcode}</p>
            <p className="text-muted-foreground">{address.country}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="size-4" aria-hidden="true" />
              Payment
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Status</span>
              <Badge variant={status.variant}>
                <StatusIcon />
                {status.label}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Method</span>
              <span className="text-foreground">{ORDER.paymentMethod}</span>
            </div>
          </CardContent>
          <CardFooter className="text-sm text-muted-foreground">
            {canRefund
              ? "Refunds return the full order total to the original payment method."
              : paymentStatus === "refunded"
                ? "The full order total has been returned to the customer."
                : "Payment is still being processed."}
          </CardFooter>
        </Card>
      </div>

      <Toaster />
    </main>
  )
}
