import { useState } from "react"
import { CircleCheck, Clock, CreditCard, MapPin, Printer, Undo2, Package } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@/components/ui/card"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell, TableFooter } from "@/components/ui/table"
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"

type PaymentStatus = "paid" | "pending" | "refunded"

const ORDER = {
  id: "1042",
  store: "Fernhill Market",
  placedAt: "14 March 2025, 10:42",
  customer: "Amara Okafor",
  phone: "+44 7700 900123",
  address: ["18 Orchard Lane", "Flat 3", "Bristol BS8 1QT", "United Kingdom"],
  deliveryNote: "Leave with the concierge if no one answers.",
  payment: {
    method: "Visa ending 4821",
    status: "paid" as PaymentStatus,
    paidAt: "14 March 2025, 10:43",
  },
  items: [
    { id: "i1", name: "Organic whole milk, 2 L", sku: "DAI-0021", quantity: 2, unitPrice: 2.4 },
    { id: "i2", name: "Sourdough loaf, sliced", sku: "BAK-0107", quantity: 1, unitPrice: 4.5 },
    { id: "i3", name: "Free-range eggs, box of 12", sku: "DAI-0045", quantity: 1, unitPrice: 3.9 },
    { id: "i4", name: "Cherry tomatoes, 250 g", sku: "PRO-0312", quantity: 3, unitPrice: 1.75 },
    { id: "i5", name: "Dark roast coffee beans, 500 g", sku: "GRO-0488", quantity: 1, unitPrice: 9.2 },
  ],
  deliveryFee: 3.5,
  tax: 4.1,
}

const PAYMENT_STATUS: Record<PaymentStatus, { label: string; variant: "success" | "warning" | "info"; icon: typeof CircleCheck }> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  pending: { label: "Payment pending", variant: "warning", icon: Clock },
  refunded: { label: "Refunded", variant: "info", icon: Undo2 },
}

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })

export default function OrderDetailPage() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(ORDER.payment.status)
  const [refundOpen, setRefundOpen] = useState(false)

  const subtotal = ORDER.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const total = subtotal + ORDER.deliveryFee + ORDER.tax
  const status = PAYMENT_STATUS[paymentStatus]
  const StatusIcon = status.icon

  function handleRefund() {
    setPaymentStatus("refunded")
    setRefundOpen(false)
    toast.success(`Refund of ${money.format(total)} sent for order #${ORDER.id}.`)
  }

  function handlePrint() {
    window.print()
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <Toaster />

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/orders">Orders</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>#{ORDER.id}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{ORDER.store}</p>
          <h1 className="text-2xl font-semibold tracking-tight">Order #{ORDER.id}</h1>
          <p className="text-sm text-muted-foreground">Placed {ORDER.placedAt}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer />
            Print receipt
          </Button>
          <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" disabled={paymentStatus === "refunded"}>
                <Undo2 />
                Refund order
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Refund order #{ORDER.id}?</DialogTitle>
                <DialogDescription>
                  {ORDER.customer} gets {money.format(total)} back to {ORDER.payment.method}. This can't be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep order</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleRefund}>
                  Refund {money.format(total)}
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
            <CardDescription>{ORDER.items.length} products in this order</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit price</TableHead>
                  <TableHead className="text-right">Line total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ORDER.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{item.name}</span>
                        <span className="font-mono text-xs text-muted-foreground">{item.sku}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">{money.format(item.unitPrice)}</TableCell>
                    <TableCell className="text-right">{money.format(item.quantity * item.unitPrice)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3} className="text-right text-muted-foreground">Subtotal</TableCell>
                  <TableCell className="text-right">{money.format(subtotal)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="text-right text-muted-foreground">Delivery</TableCell>
                  <TableCell className="text-right">{money.format(ORDER.deliveryFee)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="text-right text-muted-foreground">Tax</TableCell>
                  <TableCell className="text-right">{money.format(ORDER.tax)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="text-right font-semibold">Total</TableCell>
                  <TableCell className="text-right font-semibold">{money.format(total)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
                Delivery address
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div>
                <p className="font-medium">{ORDER.customer}</p>
                {ORDER.address.map((line) => (
                  <p key={line} className="text-muted-foreground">{line}</p>
                ))}
                <p className="mt-1 text-muted-foreground">{ORDER.phone}</p>
              </div>
              <p className="rounded-md border border-border p-3 text-muted-foreground">
                {ORDER.deliveryNote}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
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
                <span>{ORDER.payment.method}</span>
              </div>
              {paymentStatus === "paid" && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Paid at</span>
                  <span>{ORDER.payment.paidAt}</span>
                </div>
              )}
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
              {paymentStatus === "refunded"
                ? "The full amount has been refunded. Refunds are final."
                : "A full refund is available until the order is closed."}
            </CardFooter>
          </Card>
        </div>
      </div>
    </main>
  )
}
