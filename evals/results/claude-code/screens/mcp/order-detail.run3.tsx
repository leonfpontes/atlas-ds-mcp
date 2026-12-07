import { useState } from "react"
import { CircleAlert, CircleCheck, Clock, MapPin, Package, Printer, Undo2 } from "lucide-react"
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
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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

type PaymentStatus = "paid" | "pending" | "refunded" | "failed"

type OrderItem = {
  id: string
  name: string
  quantity: number
  unitPriceCents: number
}

type Order = {
  number: string
  placedAt: string
  store: string
  paymentMethod: string
  paymentStatus: PaymentStatus
  deliveryAddress: string[]
  deliveryNote: string
  shippingCents: number
  taxCents: number
  items: OrderItem[]
}

const ORDER: Order = {
  number: "1042",
  placedAt: "2026-12-05 14:32",
  store: "Fernhill Market",
  paymentMethod: "Visa ending in 4242",
  paymentStatus: "paid",
  deliveryAddress: ["Alder Street 18, Apartment 3B", "Fernhill", "Riverside 4410"],
  deliveryNote: "Leave at the side door if no one answers.",
  shippingCents: 499,
  taxCents: 612,
  items: [
    { id: "sku-1001", name: "Free-range eggs, 12 pack", quantity: 2, unitPriceCents: 425 },
    { id: "sku-1002", name: "Sourdough loaf, sliced", quantity: 1, unitPriceCents: 575 },
    { id: "sku-1003", name: "Oat milk, 1 L", quantity: 3, unitPriceCents: 259 },
    { id: "sku-1004", name: "Mixed salad leaves, 150 g", quantity: 1, unitPriceCents: 330 },
    { id: "sku-1005", name: "Dark chocolate bar, 85 %", quantity: 2, unitPriceCents: 298 },
  ],
}

const PAYMENT_STATUS: Record<
  PaymentStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: typeof CircleCheck }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  pending: { label: "Pending", variant: "warning", icon: Clock },
  refunded: { label: "Refunded", variant: "info", icon: Undo2 },
  failed: { label: "Failed", variant: "destructive", icon: CircleAlert },
}

const formatMoney = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)

export default function OrderDetailScreen() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(ORDER.paymentStatus)
  const [refundOpen, setRefundOpen] = useState(false)

  const subtotalCents = ORDER.items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0)
  const totalCents = subtotalCents + ORDER.shippingCents + ORDER.taxCents
  const status = PAYMENT_STATUS[paymentStatus]
  const StatusIcon = status.icon
  const canRefund = paymentStatus === "paid"

  const handleRefund = () => {
    setPaymentStatus("refunded")
    setRefundOpen(false)
    toast.success(`Refunded ${formatMoney(totalCents)} for order #${ORDER.number}`)
  }

  const handlePrint = () => {
    window.print()
    toast.success(`Receipt for order #${ORDER.number} sent to print`)
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{ORDER.store}</p>
          <h1 className="text-2xl font-semibold text-foreground">Order #{ORDER.number}</h1>
          <p className="text-sm text-muted-foreground">Placed {ORDER.placedAt}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer />
            Print receipt
          </Button>
          <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
            <Button
              variant="destructive"
              disabled={!canRefund}
              onClick={() => setRefundOpen(true)}
            >
              <Undo2 />
              Refund order
            </Button>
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

      {!canRefund && (
        <p className="text-sm text-muted-foreground">
          {paymentStatus === "refunded"
            ? "This order is already refunded, so it can't be refunded again."
            : "Only paid orders can be refunded."}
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
                    <TableCell>{item.name}</TableCell>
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
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Method</span>
                <span className="text-right text-foreground">{ORDER.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Amount</span>
                <span className="text-foreground">{formatMoney(totalCents)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery address</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <address className="flex flex-col not-italic text-foreground">
                  {ORDER.deliveryAddress.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </address>
              </div>
              <div className="flex gap-2">
                <Package className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <p className="text-muted-foreground">{ORDER.deliveryNote}</p>
              </div>
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
              Order #{ORDER.number} · {ORDER.store}
            </CardFooter>
          </Card>

          <Badge variant="warning" className="self-start">
            <CircleAlert />
            Example data
          </Badge>
        </div>
      </div>
    </main>
  )
}
