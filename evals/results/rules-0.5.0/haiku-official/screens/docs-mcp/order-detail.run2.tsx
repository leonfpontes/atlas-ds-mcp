import { useState } from "react"
import { CircleCheck, CreditCard, MapPin, Package, Printer, Undo2 } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"

type PaymentStatus = "paid" | "refunded"

type OrderItem = {
  id: string
  name: string
  sku: string
  quantity: number
  unitPrice: number
}

type Address = {
  name: string
  line1: string
  line2: string
  city: string
  phone: string
}

const ORDER = {
  number: "1042",
  placedAt: "14 March 2025, 18:42",
  paymentMethod: "Visa ending in 4411",
  paymentStatus: "paid" as PaymentStatus,
  deliveryWindow: "Tomorrow, 09:00 to 11:00",
  deliveryFee: 4.5,
  taxRate: 0.08,
}

const ITEMS: OrderItem[] = [
  { id: "i1", name: "Organic whole milk, 1 L", sku: "DAI-0021", quantity: 2, unitPrice: 1.89 },
  { id: "i2", name: "Sourdough loaf, country style", sku: "BAK-0107", quantity: 1, unitPrice: 4.25 },
  { id: "i3", name: "Free-range eggs, dozen", sku: "EGG-0312", quantity: 2, unitPrice: 3.6 },
  { id: "i4", name: "Cold-pressed apple juice, 750 ml", sku: "DRK-0458", quantity: 3, unitPrice: 2.4 },
  { id: "i5", name: "Aged cheddar, 250 g", sku: "DAI-0144", quantity: 1, unitPrice: 5.75 },
]

const ADDRESS: Address = {
  name: "Hannah Brooks",
  line1: "24 Fernhill Road, Flat 3B",
  line2: "Westbury Park",
  city: "Bristol BS6 7QT",
  phone: "+44 117 496 0182",
}

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })

const PAYMENT_BADGE: Record<PaymentStatus, { label: string; variant: "success" | "info"; icon: typeof CircleCheck }> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  refunded: { label: "Refunded", variant: "info", icon: Undo2 },
}

export default function OrderDetailPage() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(ORDER.paymentStatus)
  const [refundOpen, setRefundOpen] = useState(false)

  const subtotal = ITEMS.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const tax = subtotal * ORDER.taxRate
  const total = subtotal + ORDER.deliveryFee + tax
  const itemCount = ITEMS.reduce((sum, item) => sum + item.quantity, 0)

  const payment = PAYMENT_BADGE[paymentStatus]
  const PaymentIcon = payment.icon
  const isRefunded = paymentStatus === "refunded"

  function handleRefund() {
    setPaymentStatus("refunded")
    setRefundOpen(false)
    toast.success(`Refunded ${currency.format(total)} for order #${ORDER.number}`)
  }

  function handlePrint() {
    window.print()
    toast.success(`Receipt for order #${ORDER.number} sent to print`)
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <h1 className="text-2xl font-semibold text-foreground">Order #{ORDER.number}</h1>
          <p className="text-sm text-muted-foreground">
            Placed {ORDER.placedAt} · {itemCount} items
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer />
            Print receipt
          </Button>

          <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" disabled={isRefunded}>
                <Undo2 />
                {isRefunded ? "Already refunded" : "Refund order"}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Refund order #{ORDER.number}?</DialogTitle>
                <DialogDescription>
                  The customer gets {currency.format(total)} back to {ORDER.paymentMethod}. This can't be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep order</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleRefund}>
                  Refund {currency.format(total)}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Items</CardTitle>
            <CardDescription>Quantity, unit price and line total</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit price</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ITEMS.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-start gap-3">
                        <Package className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-foreground">{item.name}</p>
                          <p className="text-xs text-muted-foreground">SKU {item.sku}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                    <TableCell className="text-right tabular-nums">{currency.format(item.unitPrice)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currency.format(item.unitPrice * item.quantity)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3} className="text-muted-foreground">Subtotal</TableCell>
                  <TableCell className="text-right tabular-nums">{currency.format(subtotal)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="text-muted-foreground">Delivery</TableCell>
                  <TableCell className="text-right tabular-nums">{currency.format(ORDER.deliveryFee)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="text-muted-foreground">Tax (8%)</TableCell>
                  <TableCell className="text-right tabular-nums">{currency.format(tax)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="font-semibold text-foreground">Total</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums text-foreground">
                    {currency.format(total)}
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-4 text-muted-foreground" />
                Payment
              </CardTitle>
              <CardAction>
                <Badge variant={payment.variant}>
                  <PaymentIcon />
                  {payment.label}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Method</span>
                <span className="text-right text-foreground">{ORDER.paymentMethod}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Amount</span>
                <span className="text-right tabular-nums text-foreground">{currency.format(total)}</span>
              </div>
            </CardContent>
            <CardFooter className="text-sm text-muted-foreground">
              {isRefunded
                ? `${currency.format(total)} was returned to the customer.`
                : "Refunds go back to the original payment method."}
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-4 text-muted-foreground" />
                Delivery address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium text-foreground">{ADDRESS.name}</p>
              <p className="text-foreground">{ADDRESS.line1}</p>
              <p className="text-foreground">{ADDRESS.line2}</p>
              <p className="text-foreground">{ADDRESS.city}</p>
              <p className="pt-2 text-muted-foreground">{ADDRESS.phone}</p>
            </CardContent>
            <CardFooter className="text-sm text-muted-foreground">
              Delivery: {ORDER.deliveryWindow}
            </CardFooter>
          </Card>
        </div>
      </div>

      <Toaster position="bottom-right" />
    </main>
  )
}
