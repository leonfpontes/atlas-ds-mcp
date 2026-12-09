import { useState } from "react"
import { toast } from "sonner"
import {
  CircleAlert,
  CircleCheck,
  Clock,
  MapPin,
  Package,
  Printer,
  RotateCcw,
  Undo2,
} from "lucide-react"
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

type PaymentStatus = "paid" | "partially_refunded" | "refunded" | "pending"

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
  postalCode: string
  country: string
  phone: string
}

type Order = {
  number: string
  placedAt: string
  customerName: string
  customerEmail: string
  items: OrderItem[]
  deliveryFeeCents: number
  taxCents: number
  paymentStatus: PaymentStatus
  paymentMethod: string
  paymentLast4: string
  paidAt: string
  refundedCents: number
  deliveryAddress: Address
  deliveryWindow: string
}

const ORDER: Order = {
  number: "1042",
  placedAt: "14 March 2025, 10:42",
  customerName: "Amelia Hart",
  customerEmail: "amelia.hart@example.com",
  items: [
    {
      id: "item-1",
      name: "Organic whole milk, 1 L",
      sku: "DA-1001",
      quantity: 2,
      unitPriceCents: 189,
    },
    {
      id: "item-2",
      name: "Sourdough loaf, country style",
      sku: "BK-2044",
      quantity: 1,
      unitPriceCents: 450,
    },
    {
      id: "item-3",
      name: "Free-range eggs, 12 pack",
      sku: "EG-3012",
      quantity: 1,
      unitPriceCents: 396,
    },
    {
      id: "item-4",
      name: "Heirloom tomatoes, 500 g",
      sku: "PR-4109",
      quantity: 3,
      unitPriceCents: 275,
    },
    {
      id: "item-5",
      name: "Extra virgin olive oil, 500 ml",
      sku: "PA-5520",
      quantity: 1,
      unitPriceCents: 1295,
    },
  ],
  deliveryFeeCents: 499,
  taxCents: 412,
  paymentStatus: "paid",
  paymentMethod: "Visa",
  paymentLast4: "4242",
  paidAt: "14 March 2025, 10:43",
  refundedCents: 0,
  deliveryAddress: {
    name: "Amelia Hart",
    line1: "18 Fernhill Road",
    line2: "Flat 3",
    city: "Bristol",
    postalCode: "BS6 5QT",
    country: "United Kingdom",
    phone: "+44 117 496 0182",
  },
  deliveryWindow: "15 March 2025, 17:00 to 19:00",
}

const CURRENCY = "GBP"

const PAYMENT_STATUS: Record<
  PaymentStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive"
    icon: typeof CircleCheck
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  partially_refunded: {
    label: "Partially refunded",
    variant: "info",
    icon: Undo2,
  },
  refunded: { label: "Refunded", variant: "destructive", icon: RotateCcw },
  pending: { label: "Payment pending", variant: "warning", icon: Clock },
}

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: CURRENCY,
})

function formatMoney(cents: number) {
  return money.format(cents / 100)
}

export default function OrderDetailPage() {
  const [order, setOrder] = useState<Order>(ORDER)
  const [refundOpen, setRefundOpen] = useState(false)

  const subtotalCents = order.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceCents,
    0
  )
  const totalCents = subtotalCents + order.deliveryFeeCents + order.taxCents
  const refundableCents = totalCents - order.refundedCents
  const canRefund =
    order.paymentStatus === "paid" || order.paymentStatus === "partially_refunded"

  const status = PAYMENT_STATUS[order.paymentStatus]
  const StatusIcon = status.icon

  function handleRefund() {
    const amount = refundableCents
    setOrder((current) => ({
      ...current,
      paymentStatus: "refunded",
      refundedCents: current.refundedCents + amount,
    }))
    setRefundOpen(false)
    toast.success(`Refunded ${formatMoney(amount)} on order #${order.number}`)
  }

  function handlePrint() {
    window.print()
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
            <BreadcrumbPage>#{order.number}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Order #{order.number}
          </h1>
          <p className="text-sm text-muted-foreground">
            Placed {order.placedAt} by {order.customerName}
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
                Refund order
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Refund order #{order.number}?</DialogTitle>
                <DialogDescription>
                  The customer gets {formatMoney(refundableCents)} back to their{" "}
                  {order.paymentMethod} ending {order.paymentLast4}. This can't
                  be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep order</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleRefund}>
                  Refund {formatMoney(refundableCents)}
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
            <CardDescription>
              {order.items.length} products, {order.items.reduce((n, i) => n + i.quantity, 0)} units
            </CardDescription>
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
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{item.name}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {item.sku}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.quantity}
                    </TableCell>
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
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(subtotalCents)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3}>Delivery</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(order.deliveryFeeCents)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3}>VAT</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(order.taxCents)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="font-semibold">
                    Total
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatMoney(totalCents)}
                  </TableCell>
                </TableRow>
                {order.refundedCents > 0 && (
                  <TableRow>
                    <TableCell colSpan={3}>Refunded</TableCell>
                    <TableCell className="text-right tabular-nums">
                      −{formatMoney(order.refundedCents)}
                    </TableCell>
                  </TableRow>
                )}
              </TableFooter>
            </Table>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
              <CardDescription>
                {order.paymentMethod} ending {order.paymentLast4}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <Badge variant={status.variant}>
                  <StatusIcon />
                  {status.label}
                </Badge>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Paid at</dt>
                <dd>{order.paidAt}</dd>
                <dt className="text-muted-foreground">Refundable</dt>
                <dd className="tabular-nums">{formatMoney(refundableCents)}</dd>
              </dl>
            </CardContent>
            {!canRefund && (
              <CardFooter className="gap-2 text-sm text-muted-foreground">
                <CircleAlert className="size-4 shrink-0" />
                Refunds are only available for paid orders.
              </CardFooter>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery address</CardTitle>
              <CardDescription>{order.deliveryWindow}</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-3 text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <address className="flex flex-col not-italic">
                <span className="font-medium">{order.deliveryAddress.name}</span>
                <span>{order.deliveryAddress.line1}</span>
                {order.deliveryAddress.line2 && (
                  <span>{order.deliveryAddress.line2}</span>
                )}
                <span>{order.deliveryAddress.city}</span>
                <span>{order.deliveryAddress.postalCode}</span>
                <span>{order.deliveryAddress.country}</span>
                <span className="mt-2 text-muted-foreground">
                  {order.deliveryAddress.phone}
                </span>
              </address>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-3 text-sm">
              <Package className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="font-medium">{order.customerName}</span>
                <span className="text-muted-foreground">
                  {order.customerEmail}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
