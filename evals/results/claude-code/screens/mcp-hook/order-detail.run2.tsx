import { useState } from "react"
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
import { CircleCheck, Clock, MapPin, Printer, Undo2 } from "lucide-react"
import { toast } from "sonner"

type PaymentStatus = "paid" | "pending" | "refunded"

type OrderItem = {
  id: string
  name: string
  sku: string
  quantity: number
  unitPriceCents: number
}

type Order = {
  number: string
  placedOn: string
  customer: string
  items: OrderItem[]
  shippingCents: number
  taxCents: number
  deliveryAddress: string[]
  paymentMethod: string
  paymentStatus: PaymentStatus
  paidOn: string | null
}

const ORDER: Order = {
  number: "1042",
  placedOn: "2026-12-05",
  customer: "Maya Ortiz",
  items: [
    {
      id: "item-1",
      name: "Organic whole milk, 1 L",
      sku: "DAI-0021",
      quantity: 2,
      unitPriceCents: 189,
    },
    {
      id: "item-2",
      name: "Sourdough loaf, sliced",
      sku: "BAK-0107",
      quantity: 1,
      unitPriceCents: 425,
    },
    {
      id: "item-3",
      name: "Free-range eggs, dozen",
      sku: "DAI-0044",
      quantity: 1,
      unitPriceCents: 612,
    },
    {
      id: "item-4",
      name: "Heirloom tomatoes, 500 g",
      sku: "PRD-0313",
      quantity: 3,
      unitPriceCents: 298,
    },
  ],
  shippingCents: 500,
  taxCents: 218,
  deliveryAddress: ["18 Fernhill Road", "Apartment 4B", "Portland, OR 97205", "United States"],
  paymentMethod: "Visa ending 4242",
  paymentStatus: "paid",
  paidOn: "2026-12-05",
}

const STORE_NAME = "Fernhill Market"

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function formatDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function formatMoney(cents: number) {
  return currency.format(cents / 100)
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  if (status === "paid") {
    return (
      <Badge variant="success">
        <CircleCheck />
        Paid
      </Badge>
    )
  }
  if (status === "pending") {
    return (
      <Badge variant="warning">
        <Clock />
        Payment pending
      </Badge>
    )
  }
  return (
    <Badge variant="info">
      <Undo2 />
      Refunded
    </Badge>
  )
}

export default function OrderDetailScreen() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(ORDER.paymentStatus)
  const [refundOpen, setRefundOpen] = useState(false)

  const subtotalCents = ORDER.items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0
  )
  const totalCents = subtotalCents + ORDER.shippingCents + ORDER.taxCents
  const itemCount = ORDER.items.reduce((sum, item) => sum + item.quantity, 0)
  const canRefund = paymentStatus === "paid"

  function handleRefund() {
    setPaymentStatus("refunded")
    setRefundOpen(false)
    toast.success(`Refunded ${formatMoney(totalCents)} for order #${ORDER.number}`)
  }

  function handlePrint() {
    window.print()
    toast.success(`Receipt for order #${ORDER.number} sent to the printer`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
          <h1 className="text-2xl font-semibold text-foreground">Order #{ORDER.number}</h1>
          <p className="text-sm text-muted-foreground">
            Placed on {formatDate(ORDER.placedOn)} by {ORDER.customer}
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
                  {ORDER.customer} gets {formatMoney(totalCents)} back to {ORDER.paymentMethod}.
                  This can't be undone.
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

      {!canRefund && paymentStatus === "refunded" && (
        <p className="text-sm text-muted-foreground">
          This order has been refunded, so it can't be refunded again.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Items</CardTitle>
            <CardDescription>
              {itemCount} {itemCount === 1 ? "item" : "items"} in this order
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
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{item.name}</span>
                        <span className="text-xs text-muted-foreground">SKU {item.sku}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">{formatMoney(item.unitPriceCents)}</TableCell>
                    <TableCell className="text-right">
                      {formatMoney(item.unitPriceCents * item.quantity)}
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
                  <TableCell colSpan={3}>Shipping</TableCell>
                  <TableCell className="text-right">{formatMoney(ORDER.shippingCents)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3}>Tax</TableCell>
                  <TableCell className="text-right">{formatMoney(ORDER.taxCents)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="font-semibold text-foreground">
                    Total
                  </TableCell>
                  <TableCell className="text-right font-semibold text-foreground">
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
                <PaymentStatusBadge status={paymentStatus} />
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Method</span>
                <span className="text-foreground">{ORDER.paymentMethod}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Paid on</span>
                <span className="text-foreground">
                  {ORDER.paidOn ? formatDate(ORDER.paidOn) : "Not yet paid"}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Amount</span>
                <span className="text-foreground">{formatMoney(totalCents)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery address</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-3 text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <address className="flex flex-col not-italic text-foreground">
                {ORDER.deliveryAddress.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </address>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
