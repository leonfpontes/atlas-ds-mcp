import { useEffect, useRef } from "react"
import { ArrowLeft, CircleCheck, Clock, CreditCard } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"

const REFUND = {
  orderNumber: "FM-10482",
  orderHref: "/orders/FM-10482",
  refundReference: "rf_3Nk9Q2",
  amountCents: 4850,
  currency: "EUR",
  method: "Visa ending in 4242",
  issuedAt: "12 Jun 2025, 10:24 UTC",
  customerSeesWithin: "3 to 5 business days",
  customerSeesNote:
    "The amount appears on the customer's card statement once the bank posts it. The timing depends on the bank.",
}

const amountFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: REFUND.currency,
})

export default function RefundConfirmationScreen() {
  const toastShown = useRef(false)

  useEffect(() => {
    if (toastShown.current) return
    toastShown.current = true
    toast.success(
      `Refund of ${amountFormatter.format(REFUND.amountCents / 100)} issued for order ${REFUND.orderNumber}`
    )
  }, [])

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 bg-background p-6 text-foreground">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="success">
              <CircleCheck />
              Refunded
            </Badge>
          </div>
          <CardTitle>Refund issued</CardTitle>
          <CardDescription>
            Order {REFUND.orderNumber} · Reference {REFUND.refundReference}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1 rounded-md border border-border p-4">
              <dt className="text-sm text-muted-foreground">Amount refunded</dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {amountFormatter.format(REFUND.amountCents / 100)}
              </dd>
            </div>

            <div className="flex flex-col gap-1 rounded-md border border-border p-4">
              <dt className="text-sm text-muted-foreground">Refund method</dt>
              <dd className="flex items-center gap-2 text-base font-medium">
                <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                {REFUND.method}
              </dd>
            </div>

            <div className="flex flex-col gap-1 rounded-md border border-border p-4">
              <dt className="text-sm text-muted-foreground">Issued</dt>
              <dd className="text-base font-medium">{REFUND.issuedAt}</dd>
            </div>

            <div className="flex flex-col gap-1 rounded-md border border-border p-4">
              <dt className="text-sm text-muted-foreground">Customer sees it within</dt>
              <dd className="flex items-center gap-2 text-base font-medium">
                <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                {REFUND.customerSeesWithin}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-sm text-muted-foreground">{REFUND.customerSeesNote}</p>
        </CardContent>

        <CardFooter className="justify-end">
          <Button asChild>
            <a href={REFUND.orderHref}>
              <ArrowLeft />
              Back to order {REFUND.orderNumber}
            </a>
          </Button>
        </CardFooter>
      </Card>

      <Toaster />
    </main>
  )
}
