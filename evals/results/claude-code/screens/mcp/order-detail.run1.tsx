import { useState } from "react"
import {
  CircleAlert,
  CircleCheck,
  Clock,
  CreditCard,
  MapPin,
  Printer,
  Undo2,
  type LucideIcon,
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

type PaymentStatus = "paid" | "pending" | "refunded" | "failed"

type StatusStyle = {
  label: string
  variant: "success" | "warning" | "info" | "destructive"
  icon: LucideIcon
}

// Every payment status maps to one Atlas variant, with an icon and a text label.
const PAYMENT_STATUS: Record<PaymentStatus, StatusStyle> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  pending: { label: "Pending", variant: "warning", icon: Clock },
  refunded: { label: "Refunded", variant: "info", icon: Undo2 },
  failed: { label: "Failed", variant: "destructive", icon: CircleAlert },
}

// Example data. Prices are in cents.
const ORDER = {
  number: "FM-1042",
  placedAt: "2026-12-05T14:32:00",
  customer: "Maya Ortiz",
  paymentMethod: "Visa ending in 4242",
  paymentStatus: "paid" as PaymentStatus,
  address: {
    name: "Maya Ortiz",
    line1: "14 Fernhill Road",
    line2: "Apt 3B",
    city: "Portland",
    region: "OR",
    postalCode: "97205",
    country: "United States",
  },
}

const ITEMS = [
  { id: "item-1", name: "Sourdough loaf, 800 g", sku: "BKR-001", quantity: 2, unitPrice: 650 },
  { id: "item-2", name: "Wildflower honey, 500 g", sku: "PNT-114", quantity: 1, unitPrice: 1280 },
  { id: "item-3", name: "Oat milk, 1 L", sku: "DRY-208", quantity: 3, unitPrice: 245 },
  { id: "item-4", name: "Heirloom tomatoes, 1 kg", sku: "PRD-032", quantity: 1, unitPrice: 690 },
]

const DELIVERY_FEE = 499
const TAX = 312

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function formatMoney(cents: number) {
  return money.format(cents / 100)
}

export default function OrderDetailScreen() {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(ORDER.paymentStatus)
  const [refundOpen, setRefundOpen] = useState(false)

  const status = PAYMENT_STATUS[paymentStatus]
  const StatusIcon = status.icon

  const unitCount = ITEMS.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = ITEMS.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const total = subtotal + DELIVERY_FEE + TAX

  const placedAt = new Date(ORDER.placedAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  })

  function handleRefund() {
    setPaymentStatus("refunded")
    setRefundOpen(false)
    toast.success(`Refunded ${formatMoney(total)} for order ${ORDER.number}`)
  }

  function handlePrint() {
    window.print()
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Order {ORDER.number}</h1>
            <Badge variant="warning">Example data</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Placed {placedAt} by {ORDER.customer}
          </p>
        </div>
        <Button variant="outline" onClick={handlePrint}>
          <Printer />
          Print receipt
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
          <CardDescription>
            {ITEMS.length} products, {unitCount} units
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Unit price</TableHead>
                <TableHead className="text-right">Line total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ITEMS.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-foreground">{item.name}</span>
                      <span className="text-xs text-muted-foreground">SKU {item.sku}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">{formatMoney(item.unitPrice)}</TableCell>
                  <TableCell className="text-right">
                    {formatMoney(item.quantity * item.unitPrice)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={3} className="text-right text-muted-foreground">
                  Subtotal
                </TableCell>
                <TableCell className="text-right">{formatMoney(subtotal)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} className="text-right text-muted-foreground">
                  Delivery
                </TableCell>
                <TableCell className="text-right">{formatMoney(DELIVERY_FEE)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} className="text-right text-muted-foreground">
                  Tax
                </TableCell>
                <TableCell className="text-right">{formatMoney(TAX)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={3} className="text-right font-semibold text-foreground">
                  Total
                </TableCell>
                <TableCell className="text-right font-semibold text-foreground">
                  {formatMoney(total)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Payment</CardTitle>
            <CardDescription>{ORDER.paymentMethod}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground">Status</span>
              <Badge variant={status.variant}>
                <StatusIcon />
                {status.label}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground">Amount</span>
              <span className="font-medium text-foreground">{formatMoney(total)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CreditCard className="size-4" />
              <span>{ORDER.paymentMethod}</span>
            </div>
          </CardContent>
          <CardFooter>
            {paymentStatus === "paid" ? (
              <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
                <DialogTrigger asChild>
                  <Button variant="destructive">
                    <Undo2 />
                    Refund order
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Refund order {ORDER.number}?</DialogTitle>
                    <DialogDescription>
                      The customer gets {formatMoney(total)} back to {ORDER.paymentMethod}. This
                      can't be undone.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Keep order</Button>
                    </DialogClose>
                    <Button variant="destructive" onClick={handleRefund}>
                      Refund {formatMoney(total)}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            ) : (
              <p className="text-sm text-muted-foreground">
                Refund unavailable: this payment is {status.label.toLowerCase()}.
              </p>
            )}
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Delivery address</CardTitle>
            <CardDescription>{ORDER.address.name}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 text-sm text-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <address className="flex flex-col not-italic leading-relaxed">
                <span>{ORDER.address.line1}</span>
                <span>{ORDER.address.line2}</span>
                <span>
                  {ORDER.address.city}, {ORDER.address.region} {ORDER.address.postalCode}
                </span>
                <span>{ORDER.address.country}</span>
              </address>
            </div>
          </CardContent>
        </Card>
      </div>

      <Toaster />
    </main>
  )
}
