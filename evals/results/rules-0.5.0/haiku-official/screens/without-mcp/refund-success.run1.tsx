import { useState } from "react"
import { CheckCircle2, CreditCard, Copy, ArrowLeft, Clock } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const REFUND = {
  id: "rfd_3QpL8w2KZa",
  orderNumber: "FM-10482",
  orderHref: "/admin/orders/FM-10482",
  amount: 4850,
  currency: "EUR",
  processedAt: "2025-06-12T14:32:00Z",
  method: {
    label: "Visa ending in 4242",
    brand: "Visa",
    last4: "4242",
  },
  expectedDays: { min: 3, max: 5 },
  reason: "Item damaged in transit",
  status: "Processed" as const,
}

const CUSTOMER = {
  name: "Amélie Laurent",
  email: "amelie.laurent@example.com",
}

const currencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: REFUND.currency,
})

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

function addDays(iso: string, days: number) {
  const date = new Date(iso)
  date.setUTCDate(date.getUTCDate() + days)
  return date
}

export default function RefundConfirmationScreen() {
  const [copied, setCopied] = useState(false)

  const amountFormatted = currencyFormatter.format(REFUND.amount / 100)
  const processedFormatted = dateFormatter.format(new Date(REFUND.processedAt))
  const visibleFrom = dateFormatter.format(addDays(REFUND.processedAt, REFUND.expectedDays.min))
  const visibleTo = dateFormatter.format(addDays(REFUND.processedAt, REFUND.expectedDays.max))

  async function handleCopyId() {
    try {
      await navigator.clipboard.writeText(REFUND.id)
      setCopied(true)
      toast.success("Refund ID copied")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Could not copy the refund ID")
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Refund issued</h1>
          <p className="text-muted-foreground text-sm">
            Refund for order {REFUND.orderNumber} has been processed.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Refunded amount
              </CardTitle>
              <p className="text-3xl font-semibold tabular-nums">{amountFormatted}</p>
            </div>
            <Badge variant="secondary">{REFUND.status}</Badge>
          </div>
          <CardDescription>
            Reason: {REFUND.reason}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <Separator />

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <dt className="text-muted-foreground text-sm">Refund method</dt>
              <dd className="flex items-center gap-2 text-sm font-medium">
                <CreditCard className="text-muted-foreground size-4" aria-hidden="true" />
                {REFUND.method.label}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-muted-foreground text-sm">Processed on</dt>
              <dd className="text-sm font-medium">{processedFormatted}</dd>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <dt className="text-muted-foreground text-sm">When the customer will see it</dt>
              <dd className="flex items-start gap-2 text-sm font-medium">
                <Clock className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  Between {visibleFrom} and {visibleTo}
                  <span className="text-muted-foreground block font-normal">
                    Typically {REFUND.expectedDays.min}–{REFUND.expectedDays.max} business days,
                    depending on {REFUND.method.brand} and the customer's bank.
                  </span>
                </span>
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-muted-foreground text-sm">Customer</dt>
              <dd className="text-sm font-medium">{CUSTOMER.name}</dd>
              <dd className="text-muted-foreground text-sm">{CUSTOMER.email}</dd>
            </div>

            <div className="space-y-1">
              <dt className="text-muted-foreground text-sm">Refund ID</dt>
              <dd className="flex items-center gap-2">
                <code className="bg-muted rounded px-2 py-1 text-xs">{REFUND.id}</code>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleCopyId}
                  aria-label={copied ? "Refund ID copied" : "Copy refund ID"}
                >
                  <Copy className="size-4" aria-hidden="true" />
                </Button>
              </dd>
            </div>
          </dl>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <Button variant="outline" asChild>
            <a href={REFUND.orderHref}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to order {REFUND.orderNumber}
            </a>
          </Button>
          <Button variant="ghost" asChild>
            <a href="/admin/refunds">View all refunds</a>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
