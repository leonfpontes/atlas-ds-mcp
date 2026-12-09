import { useEffect, useRef } from "react"
import { ArrowLeft, Clock, CreditCard, CircleCheck } from "lucide-react"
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

// Example data. Replace with the refund result from the API.
const REFUND = {
  orderNumber: "FM-10482",
  orderHref: "/orders/FM-10482",
  amountCents: 4850,
  currency: "USD",
  method: "Visa ending in 4242",
  refundedAt: "2026-12-07T10:24:00Z",
  // Date the customer's bank is expected to show the money.
  visibleBy: "2026-12-17",
  bankWindow: "5 to 10 business days",
}

const amountFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: REFUND.currency,
})

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
})

const dayFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
})

export default function RefundSuccess() {
  const toasted = useRef(false)

  useEffect(() => {
    // Guard against the double effect run in React StrictMode.
    if (toasted.current) return
    toasted.current = true
    toast.success("Refund issued", {
      description: `${amountFormatter.format(REFUND.amountCents / 100)} sent to ${REFUND.method.toLowerCase()}.`,
    })
  }, [])

  const amount = amountFormatter.format(REFUND.amountCents / 100)
  const refundedAt = dateFormatter.format(new Date(REFUND.refundedAt))
  const visibleBy = dayFormatter.format(new Date(`${REFUND.visibleBy}T00:00:00Z`))

  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <Card>
        <CardHeader>
          <div>
            <Badge variant="success">
              <CircleCheck />
              Refund issued
            </Badge>
          </div>
          <CardTitle>Refund of {amount} sent</CardTitle>
          <CardDescription>Order {REFUND.orderNumber}</CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Amount</dt>
              <dd className="text-lg font-semibold text-foreground">{amount}</dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Method</dt>
              <dd className="flex items-center gap-2 text-foreground">
                <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                {REFUND.method}
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Refunded</dt>
              <dd className="text-foreground">{refundedAt}</dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Customer sees it</dt>
              <dd className="flex items-start gap-2 text-foreground">
                <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>
                  By {visibleBy}
                  <span className="block text-sm text-muted-foreground">
                    Usually {REFUND.bankWindow}, depending on the customer's bank.
                  </span>
                </span>
              </dd>
            </div>
          </dl>
        </CardContent>

        <CardFooter>
          <Button asChild>
            <a href={REFUND.orderHref}>
              <ArrowLeft />
              Back to order {REFUND.orderNumber}
            </a>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
