import { useEffect } from "react"
import { ArrowLeft, CircleCheck, CreditCard, Wallet } from "lucide-react"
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

// Example data. Replace with the refund returned by the API.
const REFUND = {
  id: "RF-20417",
  orderNumber: "FM-10482",
  orderHref: "/orders/FM-10482",
  amountCents: 8400,
  currency: "USD",
  method: "card" as RefundMethod,
  methodDetail: "Visa ending in 4242",
  issuedOn: new Date(2026, 11, 7), // 7 Dec 2026
}

type RefundMethod = "card" | "store-credit"

// How long the customer waits before the money is visible to them.
// Card refunds take 5 to 10 business days; store credit is instant.
const METHOD_TIMING: Record<
  RefundMethod,
  { label: string; icon: typeof CreditCard; minBusinessDays: number; maxBusinessDays: number }
> = {
  card: {
    label: "Original payment method",
    icon: CreditCard,
    minBusinessDays: 5,
    maxBusinessDays: 10,
  },
  "store-credit": {
    label: "Store credit",
    icon: Wallet,
    minBusinessDays: 0,
    maxBusinessDays: 0,
  },
}

const amountFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: REFUND.currency,
})

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function addBusinessDays(start: Date, days: number): Date {
  const result = new Date(start)
  let remaining = days
  while (remaining > 0) {
    result.setDate(result.getDate() + 1)
    const day = result.getDay()
    if (day !== 0 && day !== 6) remaining -= 1
  }
  return result
}

function formatVisibleWindow(method: RefundMethod, issuedOn: Date): string {
  const timing = METHOD_TIMING[method]
  if (timing.maxBusinessDays === 0) return "Available now"

  const earliest = addBusinessDays(issuedOn, timing.minBusinessDays)
  const latest = addBusinessDays(issuedOn, timing.maxBusinessDays)
  return `${dateFormatter.format(earliest)} to ${dateFormatter.format(latest)}`
}

export default function RefundSuccess() {
  const amount = amountFormatter.format(REFUND.amountCents / 100)
  const timing = METHOD_TIMING[REFUND.method]
  const MethodIcon = timing.icon
  const visibleWindow = formatVisibleWindow(REFUND.method, REFUND.issuedOn)

  useEffect(() => {
    // The id stops a second toast when React runs effects twice in development.
    toast.success(`Refunded ${amount} to the customer`, {
      id: `refund-${REFUND.id}`,
    })
  }, [amount])

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CircleCheck className="size-5 text-success" aria-hidden="true" />
            <Badge variant="success">Refunded</Badge>
          </div>
          <CardTitle className="text-xl">Refund of {amount} issued</CardTitle>
          <CardDescription>
            Refund {REFUND.id} for order {REFUND.orderNumber}.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="divide-y divide-border text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="font-medium text-foreground">{amount}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Method</dt>
              <dd className="flex items-center gap-2 text-foreground">
                <MethodIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                <span>
                  {timing.label}
                  {REFUND.method === "card" ? ` (${REFUND.methodDetail})` : ""}
                </span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Customer sees it</dt>
              <dd className="font-medium text-foreground">{visibleWindow}</dd>
            </div>
          </dl>
          {REFUND.method === "card" && (
            <p className="mt-4 text-sm text-muted-foreground">
              Card refunds can take 5 to 10 business days to appear on the customer&apos;s
              statement, depending on their bank.
            </p>
          )}
        </CardContent>

        <CardFooter className="justify-start">
          <Button variant="outline" asChild>
            <a href={REFUND.orderHref}>
              <ArrowLeft aria-hidden="true" />
              Back to order {REFUND.orderNumber}
            </a>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
