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

type RefundMethod = "original" | "store_credit" | "bank_transfer"

const REFUND = {
  orderNumber: "FM-1042",
  orderHref: "/admin/orders/FM-1042",
  customerName: "Maya Okafor",
  amount: 84.5,
  currency: "EUR",
  method: "original" as RefundMethod,
  cardLabel: "Visa ending in 4421",
  issuedAt: "2025-06-12T14:20:00Z",
}

const METHOD_LABELS: Record<RefundMethod, string> = {
  original: "Original payment method",
  store_credit: "Fernhill store credit",
  bank_transfer: "Bank transfer",
}

const CUSTOMER_TIMING: Record<RefundMethod, string> = {
  original: "Within 3 to 10 business days, depending on the card issuer.",
  store_credit: "Immediately, in the customer's Fernhill account.",
  bank_transfer: "Within 1 to 3 business days after the transfer is sent.",
}

const formatAmount = (value: number, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(value)

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(iso))

export default function RefundConfirmationPage() {
  const methodLabel = METHOD_LABELS[REFUND.method]
  const methodDetail =
    REFUND.method === "original" ? REFUND.cardLabel : undefined

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <Badge variant="success" className="w-fit">
            <CircleCheck />
            Refund issued
          </Badge>
          <CardTitle>
            Refunded {formatAmount(REFUND.amount, REFUND.currency)} to{" "}
            {REFUND.customerName}
          </CardTitle>
          <CardDescription>
            Order {REFUND.orderNumber} · Issued {formatDate(REFUND.issuedAt)} UTC
          </CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Amount</dt>
              <dd className="text-lg font-semibold">
                {formatAmount(REFUND.amount, REFUND.currency)}
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Method</dt>
              <dd className="flex items-center gap-2 font-medium">
                <CreditCard className="size-4 text-muted-foreground" />
                <span>
                  {methodLabel}
                  {methodDetail ? (
                    <span className="block text-sm font-normal text-muted-foreground">
                      {methodDetail}
                    </span>
                  ) : null}
                </span>
              </dd>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <dt className="text-sm text-muted-foreground">
                When the customer will see it
              </dt>
              <dd className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span>{CUSTOMER_TIMING[REFUND.method]}</span>
              </dd>
            </div>
          </dl>
        </CardContent>

        <CardFooter className="justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            The customer has been emailed a receipt.
          </p>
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
