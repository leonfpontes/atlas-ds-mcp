import { useState } from "react"
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  Package,
  Printer,
  RotateCcw,
} from "lucide-react"
import { toast } from "sonner"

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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type PaymentStatus = "paid" | "refunded" | "pending" | "failed"

type OrderItem = {
  id: string
  name: string
  sku: string
  quantity: number
  unitPriceCents: number
}

const STORE_NAME = "Fernhill Market"

const ORDER = {
  id: "FM-20931",
  placedAt: "2025-03-14T10:42:00Z",
  customer: {
    name: "Elena Marsh",
    email: "elena.marsh@example.com",
    phone: "+1 (555) 014-2290",
  },
  deliveryAddress: {
    line1: "42 Willow Creek Road",
    line2: "Apt 3B",
    city: "Portland",
    region: "OR",
    postalCode: "97205",
    country: "United States",
  },
  paymentMethod: "Visa ending in 4242",
  paymentStatus: "paid" as PaymentStatus,
  deliveryFeeCents: 599,
  taxCents: 1184,
  items: [
    {
      id: "itm-1",
      name: "Organic Heirloom Tomatoes",
      sku: "PRD-1043",
      quantity: 2,
      unitPriceCents: 469,
    },
    {
      id: "itm-2",
      name: "Sourdough Loaf, Country Style",
      sku: "PRD-2210",
      quantity: 1,
      unitPriceCents: 650,
    },
    {
      id: "itm-3",
      name: "Free-Range Eggs (12 ct)",
      sku: "PRD-3378",
      quantity: 3,
      unitPriceCents: 524,
    },
    {
      id: "itm-4",
      name: "Wild Blueberry Preserves",
      sku: "PRD-4105",
      quantity: 1,
      unitPriceCents: 812,
    },
  ] satisfies OrderItem[],
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
})

function formatCents(cents: number) {
  return currencyFormatter.format(cents / 100)
}

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  {
    label: string
    variant: "default" | "secondary" | "destructive" | "outline"
  }
> = {
  paid: { label: "Paid", variant: "default" },
  pending: { label: "Pending", variant: "secondary" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "outline" },
}

export default function OrderDetailPage() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    ORDER.paymentStatus
  )
  const [isRefunding, setIsRefunding] = useState(false)

  const subtotalCents = ORDER.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceCents,
    0
  )
  const totalCents = subtotalCents + ORDER.deliveryFeeCents + ORDER.taxCents

  const statusMeta = PAYMENT_STATUS_META[paymentStatus]
  const canRefund = paymentStatus === "paid" && !isRefunding

  async function handleRefund() {
    setIsRefunding(true)
    try {
      // Replace with a real refund API call.
      await new Promise((resolve) => setTimeout(resolve, 600))
      setPaymentStatus("refunded")
      toast.success(
        `Refunded ${formatCents(totalCents)} to ${ORDER.paymentMethod}.`
      )
    } catch {
      toast.error("Refund failed. Please try again.")
    } finally {
      setIsRefunding(false)
    }
  }

  function handlePrint() {
    window.print()
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-6 print:p-0">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Button variant="ghost" size="sm" className="-ml-3 print:hidden">
            <ArrowLeft className="size-4" />
            Back to orders
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              Order {ORDER.id}
            </h1>
            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {STORE_NAME} · Placed{" "}
            {dateFormatter.format(new Date(ORDER.placedAt))}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="size-4" />
            Print receipt
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={!canRefund}>
                <RotateCcw className="size-4" />
                {isRefunding ? "Refunding..." : "Refund order"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Refund this order?</AlertDialogTitle>
                <AlertDialogDescription>
                  This refunds {formatCents(totalCents)} to{" "}
                  {ORDER.paymentMethod}. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleRefund}>
                  Confirm refund
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="size-5" />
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
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ORDER.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.sku}
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCents(item.unitPriceCents)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCents(item.quantity * item.unitPriceCents)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <Separator className="my-4" />

            <dl className="ml-auto grid max-w-xs grid-cols-2 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="text-right tabular-nums">
                {formatCents(subtotalCents)}
              </dd>
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="text-right tabular-nums">
                {formatCents(ORDER.deliveryFeeCents)}
              </dd>
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="text-right tabular-nums">
                {formatCents(ORDER.taxCents)}
              </dd>
              <dt className="font-semibold">Total</dt>
              <dd className="text-right font-semibold tabular-nums">
                {formatCents(totalCents)}
              </dd>
            </dl>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-5" />
                Delivery address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{ORDER.customer.name}</p>
              <p>{ORDER.deliveryAddress.line1}</p>
              {ORDER.deliveryAddress.line2 && (
                <p>{ORDER.deliveryAddress.line2}</p>
              )}
              <p>
                {ORDER.deliveryAddress.city}, {ORDER.deliveryAddress.region}{" "}
                {ORDER.deliveryAddress.postalCode}
              </p>
              <p>{ORDER.deliveryAddress.country}</p>
              <Separator className="my-3" />
              <p className="text-muted-foreground">{ORDER.customer.email}</p>
              <p className="text-muted-foreground">{ORDER.customer.phone}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-5" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Method</span>
                <span>{ORDER.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="tabular-nums">
                  {formatCents(totalCents)}
                </span>
              </div>
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
              {paymentStatus === "refunded"
                ? "The full amount has been returned to the customer."
                : "Refunds return the full order amount to the original payment method."}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
