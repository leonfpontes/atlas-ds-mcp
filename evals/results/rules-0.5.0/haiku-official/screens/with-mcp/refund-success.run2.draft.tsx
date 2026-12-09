import { ArrowLeft, CircleCheck, Clock, CreditCard } from "lucide-react"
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

const REFUND = {
  orderNumber: "FM-10482",
  orderHref: "/orders/FM-10482",
  amount: 84.0,
  currency: "USD",
  method: "Visa ending 4242",
  expectedBy: "March 21 to March 25, 2025",
  timing: "Banks usually post refunds within 5 to 10 business days.",
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: REFUND.currency,
})

export default function RefundConfirmationPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <Badge variant="success" className="w-fit">
            <CircleCheck />
            Refund issued
          </Badge>
          <CardTitle className="text-2xl">
            {money.format(REFUND.amount)} refunded
          </CardTitle>
          <CardDescription>
            Order {REFUND.orderNumber} at Fernhill Market
          </CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Amount</dt>
              <dd className="font-medium tabular-nums">
                {money.format(REFUND.amount)}
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Method</dt>
              <dd className="flex items-center gap-2 font-medium">
                <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                {REFUND.method}
              </dd>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <dt className="text-sm text-muted-foreground">
                When the customer will see it
              </dt>
              <dd className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>
                  <span className="block font-medium">{REFUND.expectedBy}</span>
                  <span className="block text-sm text-muted-foreground">
                    {REFUND.timing}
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
