import { useState } from "react"
import { CircleCheck, MapPin, Printer, Receipt, RotateCcw } from "lucide-react"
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

type PaymentStatus = "paid" | "refunded"

type OrderItem = {
  id: string
  name: string
  sku: string
  quantity: number
  unitPriceCents: number
}

const ORDER = {
  number: "1042",
  placedAt: "14 March 2025, 10:42",
  customer: "Amara Okafor",
  address: {
    line1: "24 Quarry Lane",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS1 4DJ",
    country: "United Kingdom",
  },
  deliveryNote: "Leave with the neighbour if no answer.",
  paymentMethod: "Visa ending in 4821",
  deliveryFeeCents: 450,
  taxCents: 1260,
  items: [
    { id: "li-1", name: "Organic free-range eggs (12)", sku: "EGG-012", quantity: 2, unitPriceCents: 390 },
    { id: "li-2", name: "Sourdough loaf, seeded", sku: "BRD-SDS", quantity: 1, unitPriceCents: 425 },
    { id: "li-3", name: "Fernhill oat milk, 1 L", sku: "DRY-OAT1", quantity: 3, unitPriceCents: 189 },
    { id: "li-4", name: "Heritage tomatoes, 500 g", sku: "VEG-TOM5", quantity: 1, unitPriceCents: 360 },
    { id: "li-5", name: "Dark chocolate 85%, 100 g", sku: "CON-CHO85", quantity: 2, unitPriceCents: 275 },
  ] satisfies OrderItem[],
}

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })

function formatMoney(cents: number) {
  return currency.format(cents / 100)
}

export default function OrderDetailPage() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("paid")
  const [refundOpen, setRefundOpen] = useState(false)

  const subtotalCents = ORDER.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceCents,
    0,
  )
  const totalCents = subtotalCents + ORDER.deliveryFeeCents + ORDER.taxCents
  const isRefunded = paymentStatus === "refunded"

  function handleRefund() {
    setPaymentStatus("refunded")
    setRefundOpen(false)
    toast.success(`Refund of ${formatMoney(totalCents)} sent for order #${ORDER.number}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/orders">Orders</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Order #{ORDER.number}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Order #{ORDER.number}</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market · Placed {ORDER.placedAt} · {ORDER.customer}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer />
            Print receipt
          </Button>
          <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
            <Button
              variant="destructive"
              disabled={isRefunded}
              onClick={() => setRefundOpen(true)}
            >
              <RotateCcw />
              {isRefunded ? "Order already refunded" : "Refund order"}
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Refund order #{ORDER.number}?</DialogTitle>
                <DialogDescription>
                  {ORDER.customer} gets {formatMoney(totalCents)} back to {ORDER.paymentMethod}. The
                  items are marked as returned and this can't be undone.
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
                  <TableHead className="text-right">Quantity</TableHead>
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
                    <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatMoney(item.unitPriceCents)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatMoney(item.quantity * item.unitPriceCents)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3}>Subtotal</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(subtotalCents)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3}>Delivery</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(ORDER.deliveryFeeCents)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3}>Tax</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(ORDER.taxCents)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="font-semibold">Total</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatMoney(totalCents)}
                  </TableCell>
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
                {isRefunded ? (
                  <Badge variant="info">
                    <RotateCcw />
                    Refunded
                  </Badge>
                ) : (
                  <Badge variant="success">
                    <CircleCheck />
                    Paid
                  </Badge>
                )}
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Method</span>
                <span>{ORDER.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="tabular-nums">{formatMoney(totalCents)}</span>
              </div>
            </CardContent>
            {isRefunded && (
              <CardFooter className="text-sm text-muted-foreground">
                The full amount was refunded to the original payment method.
              </CardFooter>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery address</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <address className="not-italic leading-relaxed">
                  {ORDER.customer}
                  <br />
                  {ORDER.address.line1}
                  <br />
                  {ORDER.address.line2}
                  <br />
                  {ORDER.address.city}
                  <br />
                  {ORDER.address.postcode}
                  <br />
                  {ORDER.address.country}
                </address>
              </div>
              <p className="text-muted-foreground">Note: {ORDER.deliveryNote}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Receipt</CardTitle>
              <CardDescription>Print a copy for the customer or your records.</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button variant="outline" className="w-full" onClick={() => window.print()}>
                <Receipt />
                Print receipt
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </main>
  )
}
