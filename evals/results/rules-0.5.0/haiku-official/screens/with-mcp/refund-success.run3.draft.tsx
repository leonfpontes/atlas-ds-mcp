import { ArrowLeft, CircleCheck, Clock, CreditCard, Receipt } from "lucide-react"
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
  orderHref: "/admin/orders/FM-10482",
  customerName: "Priya Raman",
  amount: 84.0,
  currency: "USD",
  method: "Visa ending in 4242",
  issuedAt: "June 12, 2025 at 2:32 PM",
  expectedFrom: "June 19, 2025",
  expectedTo: "June 24, 2025",
}

const amountFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: REFUND.currency,
})

export default function RefundConfirmationPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 bg-background p-6 text-foreground">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">
              <CircleCheck />
              Refunded
            </Badge>
          </div>
          <CardTitle>Refund issued for order {REFUND.orderNumber}</CardTitle>
          <CardDescription>
            {REFUND.customerName} has been refunded. The amount is on its way back to the original payment method.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <Receipt className="size-4" aria-hidden="true" />
                Refunded amount
              </dt>
              <dd className="text-lg font-semibold">
                {amountFormatter.format(REFUND.amount)}
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <CreditCard className="size-4" aria-hidden="true" />
                Method
              </dt>
              <dd className="text-base font-medium">{REFUND.method}</dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Issued</dt>
              <dd className="text-base font-medium">{REFUND.issuedAt}</dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="size-4" aria-hidden="true" />
                Customer sees it by
              </dt>
              <dd className="text-base font-medium">
                {REFUND.expectedFrom} to {REFUND.expectedTo}
              </dd>
              <dd className="text-sm text-muted-foreground">
                Usually 5 to 10 business days after issue, depending on the card issuer.
              </dd>
            </div>
          </dl>
        </CardContent>

        <CardFooter className="flex flex-wrap justify-between gap-3">
          <Button asChild variant="outline">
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
