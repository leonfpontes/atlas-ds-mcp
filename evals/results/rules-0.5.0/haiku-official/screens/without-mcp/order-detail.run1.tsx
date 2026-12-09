import { useState } from "react"
import { CreditCard, MapPin, Package, Printer, RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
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

type PaymentStatus = "paid" | "partially_refunded" | "refunded"

interface OrderItem {
  id: string
  name: string
  sku: string
  quantity: number
  unitPriceCents: number
}

const ORDER = {
  id: "FM-20931",
  placedAt: "14 Mar 2025, 10:42",
  customer: {
    name: "Elena Marsh",
    email: "elena.marsh@example.com",
    phone: "+1 (555) 014-2290",
  },
  address: {
    line1: "428 Birch Lane",
    line2: "Apt 3B",
    city: "Portland",
    region: "OR",
    postalCode: "97205",
    country: "United States",
  },
  delivery: {
    method: "Standard delivery",
    estimate: "17 Mar 2025",
    trackingNumber: "1Z999AA10123456784",
  },
  payment: {
    method: "Visa ending in 4242",
    status: "paid" as PaymentStatus,
    refundedCents: 0,
  },
  items: [
    {
      id: "itm_1",
      name: "Stoneware Pour-Over Set",
      sku: "FM-KIT-0141",
      quantity: 1,
      unitPriceCents: 4800,
    },
    {
      id: "itm_2",
      name: "Single-Origin Ethiopian Beans, 340 g",
      sku: "FM-COF-0278",
      quantity: 2,
      unitPriceCents: 1650,
    },
    {
      id: "itm_3",
      name: "Linen Tea Towel (Set of 3)",
      sku: "FM-TXT-0092",
      quantity: 1,
      unitPriceCents: 2200,
    },
    {
      id: "itm_4",
      name: "Beeswax Food Wraps, Medium",
      sku: "FM-HOM-0315",
      quantity: 3,
      unitPriceCents: 850,
    },
  ] satisfies OrderItem[],
  subtotalDiscountCents: 500,
  shippingCents: 695,
  taxCents: 712,
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const formatCents = (cents: number) => currency.format(cents / 100)

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  paid: {
    label: "Paid",
    className:
      "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300",
  },
  partially_refunded: {
    label: "Partially refunded",
    className:
      "bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300",
  },
  refunded: {
    label: "Refunded",
    className:
      "bg-rose-100 text-rose-800 hover:bg-rose-100 dark:bg-rose-900/40 dark:text-rose-300",
  },
}

export default function OrderDetailPage() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    ORDER.payment.status
  )
  const [refundedCents, setRefundedCents] = useState<number>(
    ORDER.payment.refundedCents
  )
  const [isRefunding, setIsRefunding] = useState(false)

  const itemsSubtotalCents = ORDER.items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0
  )
  const totalCents =
    itemsSubtotalCents -
    ORDER.subtotalDiscountCents +
    ORDER.shippingCents +
    ORDER.taxCents
  const refundableCents = totalCents - refundedCents
  const canRefund = paymentStatus !== "refunded" && refundableCents > 0
  const statusMeta = PAYMENT_STATUS_META[paymentStatus]

  const handleRefund = async () => {
    setIsRefunding(true)
    try {
      // Replace with the real refund request to your payments API.
      await new Promise((resolve) => setTimeout(resolve, 800))
      setRefundedCents(totalCents)
      setPaymentStatus("refunded")
      toast.success("Refund issued", {
        description: `${formatCents(refundableCents)} was returned to ${ORDER.payment.method}.`,
      })
    } catch {
      toast.error("Refund failed", {
        description: "The payment provider did not accept the refund. Try again.",
      })
    } finally {
      setIsRefunding(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              Order {ORDER.id}
            </h1>
            <Badge className={statusMeta.className}>{statusMeta.label}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Placed {ORDER.placedAt}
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
                Refund {formatCents(refundableCents)}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Refund this order?</AlertDialogTitle>
                <AlertDialogDescription>
                  This returns {formatCents(refundableCents)} to{" "}
                  {ORDER.payment.method}. The customer will be notified by
                  email. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isRefunding}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleRefund}
                  disabled={isRefunding}
                >
                  {isRefunding ? "Processing..." : "Confirm refund"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="size-5" />
                Items
              </CardTitle>
              <CardDescription>
                {ORDER.items.reduce((sum, i) => sum + i.quantity, 0)} units in
                this order
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-center">Qty</TableHead>
                    <TableHead className="text-right">Unit price</TableHead>
                    <TableHead className="text-right">Line total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ORDER.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-muted-foreground">
                          SKU {item.sku}
                        </div>
                      </TableCell>
                      <TableCell className="text-center tabular-nums">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCents(item.unitPriceCents)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCents(item.unitPriceCents * item.quantity)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Separator />

              <dl className="ml-auto grid max-w-xs grid-cols-2 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="text-right tabular-nums">
                  {formatCents(itemsSubtotalCents)}
                </dd>

                <dt className="text-muted-foreground">Discount</dt>
                <dd className="text-right tabular-nums">
                  −{formatCents(ORDER.subtotalDiscountCents)}
                </dd>

                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="text-right tabular-nums">
                  {formatCents(ORDER.shippingCents)}
                </dd>

                <dt className="text-muted-foreground">Tax</dt>
                <dd className="text-right tabular-nums">
                  {formatCents(ORDER.taxCents)}
                </dd>

                <dt className="font-semibold">Total</dt>
                <dd className="text-right font-semibold tabular-nums">
                  {formatCents(totalCents)}
                </dd>

                {refundedCents > 0 && (
                  <>
                    <dt className="text-rose-600 dark:text-rose-400">
                      Refunded
                    </dt>
                    <dd className="text-right tabular-nums text-rose-600 dark:text-rose-400">
                      −{formatCents(refundedCents)}
                    </dd>
                  </>
                )}
              </dl>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-5" />
                Delivery
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <address className="space-y-0.5 not-italic">
                <p className="font-medium">{ORDER.customer.name}</p>
                <p>{ORDER.address.line1}</p>
                {ORDER.address.line2 && <p>{ORDER.address.line2}</p>}
                <p>
                  {ORDER.address.city}, {ORDER.address.region}{" "}
                  {ORDER.address.postalCode}
                </p>
                <p>{ORDER.address.country}</p>
              </address>

              <Separator />

              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                <dt className="text-muted-foreground">Method</dt>
                <dd>{ORDER.delivery.method}</dd>
                <dt className="text-muted-foreground">Estimated</dt>
                <dd>{ORDER.delivery.estimate}</dd>
                <dt className="text-muted-foreground">Tracking</dt>
                <dd className="break-all font-mono text-xs">
                  {ORDER.delivery.trackingNumber}
                </dd>
              </dl>

              <Separator />

              <div className="space-y-0.5">
                <p className="text-muted-foreground">Contact</p>
                <p>{ORDER.customer.email}</p>
                <p>{ORDER.customer.phone}</p>
              </div>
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
                <Badge className={statusMeta.className}>
                  {statusMeta.label}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Method</span>
                <span>{ORDER.payment.method}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Charged</span>
                <span className="tabular-nums">
                  {formatCents(totalCents)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Refunded</span>
                <span className="tabular-nums">
                  {formatCents(refundedCents)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
