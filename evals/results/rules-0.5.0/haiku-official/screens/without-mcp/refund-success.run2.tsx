import { useEffect, useRef } from "react"
import { ArrowLeft, CheckCircle2, Clock3, CreditCard, Receipt } from "lucide-react"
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
import { Separator } from "@/components/ui/separator"

const REFUND = {
  id: "rf_3QH8k2L9",
  orderNumber: "FM-10482",
  orderHref: "/admin/orders/FM-10482",
  customerName: "Priya Raman",
  amountCents: 4750,
  currency: "GBP",
  reason: "Item arrived damaged",
  processedAt: "2025-03-12T09:41:00Z",
  method: {
    label: "Original payment method",
    detail: "Visa ending in 4242",
    kind: "card" as const,
  },
  // Estimated window for the funds to appear on the customer's statement.
  arrival: {
    earliest: "2025-03-17T00:00:00Z",
    latest: "2025-03-21T00:00:00Z",
    note: "Banks can take longer to post refunds. Contact your bank if it hasn't appeared after this window.",
  },
}

const currencyFormatter = (currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency })

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
})

export default function RefundConfirmationScreen() {
  const toastShown = useRef(false)

  useEffect(() => {
    if (toastShown.current) return
    toastShown.current = true
    toast.success("Refund issued", {
      description: `${currencyFormatter(REFUND.currency).format(
        REFUND.amountCents / 100
      )} refunded on order ${REFUND.orderNumber}.`,
    })
  }, [])

  const amount = currencyFormatter(REFUND.currency).format(
    REFUND.amountCents / 100
  )
  const processed = dateTimeFormatter.format(new Date(REFUND.processedAt))
  const arrivalStart = dateFormatter.format(new Date(REFUND.arrival.earliest))
  const arrivalEnd = dateFormatter.format(new Date(REFUND.arrival.latest))

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Refund issued</h1>
        <p className="text-muted-foreground text-sm">
          Refund {REFUND.id} for {REFUND.customerName} was sent on {processed}.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-4">
            <span>Refund amount</span>
            <span className="text-2xl tabular-nums">{amount}</span>
          </CardTitle>
          <CardDescription>{REFUND.reason}</CardDescription>
        </CardHeader>

        <Separator />

        <CardContent className="grid gap-6 pt-6 sm:grid-cols-2">
          <section className="flex flex-col gap-2">
            <div className="text-muted-foreground flex items-center gap-2 text-sm font-medium">
              <CreditCard className="size-4" aria-hidden="true" />
              Method
            </div>
            <p className="text-sm font-medium">{REFUND.method.label}</p>
            <p className="text-muted-foreground text-sm">{REFUND.method.detail}</p>
            <Badge variant="secondary" className="w-fit">
              Card refund
            </Badge>
          </section>

          <section className="flex flex-col gap-2">
            <div className="text-muted-foreground flex items-center gap-2 text-sm font-medium">
              <Clock3 className="size-4" aria-hidden="true" />
              Customer sees it
            </div>
            <p className="text-sm font-medium">
              {arrivalStart} to {arrivalEnd}
            </p>
            <p className="text-muted-foreground text-sm">{REFUND.arrival.note}</p>
          </section>
        </CardContent>

        <Separator />

        <CardFooter className="flex flex-col gap-3 pt-6 sm:flex-row sm:justify-between">
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <Receipt className="size-4" aria-hidden="true" />
            Order {REFUND.orderNumber}
          </div>
          <Button variant="outline" asChild>
            <a href={REFUND.orderHref}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to order
            </a>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
