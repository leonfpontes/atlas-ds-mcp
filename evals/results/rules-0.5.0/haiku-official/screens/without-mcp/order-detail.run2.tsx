import { useState } from "react"
import { toast } from "sonner"
import { MapPin, CreditCard, Package, Printer, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type PaymentStatus = "paid" | "partially_refunded" | "refunded" | "pending"

type OrderItem = {
  id: string
  name: string
  sku: string
  quantity: number
  unitPriceCents: number
}

type Address = {
  recipient: string
  line1: string
  line2?: string
  city: string
  postcode: string
  country: string
  phone: string
}

const ORDER = {
  number: "FM-20931",
  placedAt: "14 March 2025, 10:42",
  customer: "Eleanor Hartley",
  email: "eleanor.hartley@example.com",
  deliveryNote: "Leave with the concierge if no one answers.",
  shippingCents: 595,
  taxCents: 1_168,
}

const ITEMS: OrderItem[] = [
  { id: "1", name: "Organic Heirloom Tomatoes", sku: "PRD-1042", quantity: 3, unitPriceCents: 450 },
  { id: "2", name: "Sourdough Loaf, Country Style", sku: "PRD-2210", quantity: 2, unitPriceCents: 575 },
  { id: "3", name: "Free-Range Eggs (12 pack)", sku: "PRD-3087", quantity: 1, unitPriceCents: 695 },
  { id: "4", name: "Wild Honey, 340g", sku: "PRD-4411", quantity: 1, unitPriceCents: 1_250 },
]

const ADDRESS: Address = {
  recipient: "Eleanor Hartley",
  line1: "18 Fernhill Terrace",
  line2: "Flat 3",
  city: "Bristol",
  postcode: "BS8 1QT",
  country: "United Kingdom",
  phone: "+44 117 496 0182",
}

const PAYMENT = {
  status: "paid" as PaymentStatus,
  method: "Visa ending 4242",
  transactionId: "pi_3QxK9d2eZvKYlo2C1",
  refundedCents: 0,
}

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })

const formatMoney = (cents: number) => currency.format(cents / 100)

const paymentBadge: Record<PaymentStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  paid: { label: "Paid", variant: "default" },
  partially_refunded: { label: "Partially refunded", variant: "secondary" },
  refunded: { label: "Refunded", variant: "destructive" },
  pending: { label: "Pending", variant: "outline" },
}

export default function OrderDetailPage() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(PAYMENT.status)
  const [refundedCents, setRefundedCents] = useState<number>(PAYMENT.refundedCents)
  const [isRefunding, setIsRefunding] = useState(false)

  const subtotalCents = ITEMS.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0)
  const totalCents = subtotalCents + ORDER.shippingCents + ORDER.taxCents
  const netCents = totalCents - refundedCents
  const canRefund = paymentStatus === "paid" || paymentStatus === "partially_refunded"

  const handleRefund = () => {
    if (!canRefund || isRefunding) return
    setIsRefunding(true)

    const refundAmount = netCents
    const promise = new Promise<void>((resolve) => setTimeout(resolve, 1200))

    toast.promise(promise, {
      loading: "Processing refund...",
      success: () => {
        setRefundedCents((prev) => prev + refundAmount)
        setPaymentStatus("refunded")
        setIsRefunding(false)
        return `Refunded ${formatMoney(refundAmount)} to ${PAYMENT.method}`
      },
      error: () => {
        setIsRefunding(false)
        return "Refund failed. Please try again."
      },
    })
  }

  const handlePrint = () => {
    window.print()
  }

  const badge = paymentBadge[paymentStatus]

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 print:p-0">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <h1 className="text-2xl font-semibold tracking-tight">Order {ORDER.number}</h1>
          <p className="text-sm text-muted-foreground">Placed {ORDER.placedAt}</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print receipt
          </Button>
          <Button variant="destructive" onClick={handleRefund} disabled={!canRefund || isRefunding}>
            <RotateCcw className="mr-2 h-4 w-4" />
            {isRefunding ? "Refunding..." : "Refund"}
          </Button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Items
              </CardTitle>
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
                  {ITEMS.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-muted-foreground">{item.sku}</div>
                      </TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{formatMoney(item.unitPriceCents)}</TableCell>
                      <TableCell className="text-right">
                        {formatMoney(item.quantity * item.unitPriceCents)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Separator className="my-4" />

              <dl className="ml-auto grid max-w-xs grid-cols-2 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="text-right">{formatMoney(subtotalCents)}</dd>
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="text-right">{formatMoney(ORDER.shippingCents)}</dd>
                <dt className="text-muted-foreground">Tax</dt>
                <dd className="text-right">{formatMoney(ORDER.taxCents)}</dd>
                <dt className="font-medium">Total</dt>
                <dd className="text-right font-medium">{formatMoney(totalCents)}</dd>
                {refundedCents > 0 && (
                  <>
                    <dt className="text-muted-foreground">Refunded</dt>
                    <dd className="text-right text-destructive">-{formatMoney(refundedCents)}</dd>
                    <dt className="font-medium">Net</dt>
                    <dd className="text-right font-medium">{formatMoney(netCents)}</dd>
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
                <MapPin className="h-5 w-5" />
                Delivery address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{ADDRESS.recipient}</p>
              <p>{ADDRESS.line1}</p>
              {ADDRESS.line2 && <p>{ADDRESS.line2}</p>}
              <p>{ADDRESS.city}</p>
              <p>{ADDRESS.postcode}</p>
              <p>{ADDRESS.country}</p>
              <p className="pt-2 text-muted-foreground">{ADDRESS.phone}</p>
              {ORDER.deliveryNote && (
                <p className="pt-2 text-muted-foreground">Note: {ORDER.deliveryNote}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge variant={badge.variant}>{badge.label}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Method</span>
                <span>{PAYMENT.method}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Transaction</span>
                <span className="truncate font-mono text-xs">{PAYMENT.transactionId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Customer</span>
                <span>{ORDER.customer}</span>
              </div>
            </CardContent>
            <CardFooter className="print:hidden">
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleRefund}
                disabled={!canRefund || isRefunding}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                {isRefunding ? "Refunding..." : `Refund ${formatMoney(netCents)}`}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
