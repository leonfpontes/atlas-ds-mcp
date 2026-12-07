import { useState } from "react"
import { CircleCheck, CreditCard, MapPin, Package, Printer, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent } from "@/components/ui/card"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog"
import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table"

type PaymentStatus = "paid" | "refunded"

const ORDER = {
  number: "1042",
  placedAt: "12 May 2025, 14:32",
  customer: "Maya Chen",
  email: "maya.chen@example.com",
  phone: "+1 555 0148",
  address: ["18 Orchard Lane", "Apartment 4B", "Portland, OR 97205", "United States"],
  paymentMethod: "Visa ending in 4242",
  shipping: 4.9,
  taxRate: 0.08,
}

const ITEMS = [
  { id: "p-101", name: "Organic free-range eggs, 12 pack", sku: "EGG-012", quantity: 2, unitPrice: 5.5 },
  { id: "p-204", name: "Sourdough loaf, country style", sku: "BRD-SRD", quantity: 1, unitPrice: 6.25 },
  { id: "p-318", name: "Oat milk, unsweetened, 1 L", sku: "DRY-OAT", quantity: 3, unitPrice: 2.4 },
  { id: "p-422", name: "Honeycrisp apples, per lb", sku: "PRD-APL", quantity: 4, unitPrice: 1.8 },
]

const PAYMENT_STATUS: Record<PaymentStatus, { label: string; variant: "success" | "info"; icon: typeof CircleCheck }> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  refunded: { label: "Refunded", variant: "info", icon: Undo2 },
}

function formatMoney(value: number) {
  return `$${value.toFixed(2)}`
}

export default function OrderDetailPage() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("paid")

  const subtotal = ITEMS.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const tax = subtotal * ORDER.taxRate
  const total = subtotal + tax + ORDER.shipping
  const isRefunded = paymentStatus === "refunded"
  const status = PAYMENT_STATUS[paymentStatus]
  const StatusIcon = status.icon

  function handleRefund() {
    setPaymentStatus("refunded")
    toast.success(`Refunded ${formatMoney(total)} for order #${ORDER.number}`)
  }

  function handlePrint() {
    window.print()
    toast.success(`Receipt for order #${ORDER.number} sent to print`)
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Fernhill Market · Orders</p>
          <h1 className="text-2xl font-semibold tracking-tight">Order #{ORDER.number}</h1>
          <p className="text-sm text-muted-foreground">Placed {ORDER.placedAt}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer />
            Print receipt
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={isRefunded}>
                <Undo2 />
                {isRefunded ? "Already refunded" : "Refund order"}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Refund order #{ORDER.number}?</DialogTitle>
                <DialogDescription>
                  {ORDER.customer} gets {formatMoney(total)} back on {ORDER.paymentMethod}. This can't be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep order</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button variant="destructive" onClick={handleRefund}>
                    Refund {formatMoney(total)}
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Items</CardTitle>
            <CardDescription>{ITEMS.length} products in this order</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Line total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ITEMS.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-xs text-muted-foreground">SKU {item.sku}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatMoney(item.unitPrice)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatMoney(item.quantity * item.unitPrice)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3} className="text-right text-muted-foreground">Subtotal</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(subtotal)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="text-right text-muted-foreground">Tax</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(tax)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="text-right text-muted-foreground">Shipping</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(ORDER.shipping)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="text-right font-semibold">Total</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{formatMoney(total)}</TableCell>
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
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex items-start gap-3">
                <CreditCard className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="flex flex-col">
                  <span className="text-muted-foreground">Method</span>
                  <span>{ORDER.paymentMethod}</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Package className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="flex flex-col">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="tabular-nums">{formatMoney(total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery address</CardTitle>
            </CardHeader>
            <CardContent className="flex items-start gap-3 text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <address className="flex flex-col gap-1 not-italic">
                <span className="font-medium">{ORDER.customer}</span>
                {ORDER.address.map((line) => (
                  <span key={line}>{line}</span>
                ))}
                <span className="text-muted-foreground">{ORDER.email}</span>
                <span className="text-muted-foreground">{ORDER.phone}</span>
              </address>
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster />
    </main>
  )
}
