import { useEffect, useRef } from "react"
import { CircleCheck, CreditCard, ArrowLeft, Clock } from "lucide-react"
import { toast } from "sonner"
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
  amount: "$84.00",
  currency: "USD",
  method: "Visa ending in 4242",
  methodDetail: "Original payment method",
  processedOn: "Mon, Dec 7, 2026",
  arrivalWindow: "Dec 10–14, 2026",
  arrivalNote: "Usually 3–5 business days, depending on your bank.",
} as const

export default function RefundSuccess() {
  const toasted = useRef(false)

  useEffect(() => {
    if (toasted.current) return
    toasted.current = true
    toast.success(`Refund of ${REFUND.amount} issued`, {
      description: `Order ${REFUND.orderNumber} · ${REFUND.method}`,
    })
  }, [])

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 bg-background p-6 text-foreground">
      <nav aria-label="Breadcrumb">
        <a
          href={REFUND.orderHref}
          className="inline-flex items-center gap-2 text-14 font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to order {REFUND.orderNumber}
        </a>
      </nav>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <CircleCheck className="size-6 text-success" aria-hidden="true" />
            <Badge variant="success">Refunded</Badge>
          </div>
          <CardTitle className="text-20 font-semibold">
            Refund issued for order {REFUND.orderNumber}
          </CardTitle>
          <CardDescription>
            Processed on {REFUND.processedOn}.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-4 text-14">
            <dt className="text-muted-foreground">Amount</dt>
            <dd className="font-semibold tabular-nums">
              {REFUND.amount} {REFUND.currency}
            </dd>

            <dt className="text-muted-foreground">Method</dt>
            <dd className="flex flex-col gap-1">
              <span className="flex items-center gap-2">
                <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                {REFUND.method}
              </span>
              <span className="text-13 text-muted-foreground">{REFUND.methodDetail}</span>
            </dd>

            <dt className="text-muted-foreground">Customer sees it</dt>
            <dd className="flex flex-col gap-1">
              <span className="flex items-center gap-2">
                <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                By {REFUND.arrivalWindow}
              </span>
              <span className="text-13 text-muted-foreground">{REFUND.arrivalNote}</span>
            </dd>
          </dl>
        </CardContent>

        <CardFooter>
          <Button asChild>
            <a href={REFUND.orderHref}>View order {REFUND.orderNumber}</a>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
