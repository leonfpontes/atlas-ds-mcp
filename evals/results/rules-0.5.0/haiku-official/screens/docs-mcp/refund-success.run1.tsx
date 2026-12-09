import { ArrowLeft, CcircleCheck as CircleCheckIcon, Clock, CreditCard, Receipt } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const ORDER = {
  id: "1048",
  number: "FM-1048",
  customer: "Maya Lindqvist",
}

const REFUND = {
  id: "RF-2291",
  amountCents: 4850,
  currency: "USD",
  method: "Visa ending 4242 (original payment method)",
  issuedAt: "2025-06-12T14:32:00Z",
  minBusinessDays: 5,
  maxBusinessDays: 10,
}

function formatAmount(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100)
}

function addBusinessDays(from: Date, days: number) {
  const result = new Date(from)
  let added = 0
  while (added < days) {
    result.setDate(result.getDate() + 1)
    const day = result.getDay()
    if (day !== 0 && day !== 6) added += 1
  }
  return result
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
})

export default function RefundConfirmation() {
  const issuedAt = new Date(REFUND.issuedAt)
  const earliest = addBusinessDays(issuedAt, REFUND.minBusinessDays)
  const latest = addBusinessDays(issuedAt, REFUND.maxBusinessDays)
  const amount = formatAmount(REFUND.amountCents, REFUND.currency)
  const orderHref = `/orders/${ORDER.id}`

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <Breadcrumb aria-label="Breadcrumb">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/orders">Orders</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={orderHref}>{ORDER.number}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Refund</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <h1 className="text-2xl font-semibold text-foreground">Refund issued</h1>

      <Card>
        <CardHeader>
          <div>
            <Badge variant="success">
              <CircleCheckIcon />
              Refunded
            </Badge>
          </div>
          <CardTitle>Refund {REFUND.id}</CardTitle>
          <CardDescription>
            {amount} was refunded to {ORDER.customer} for order {ORDER.number}.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <Receipt className="size-4" aria-hidden="true" />
                Amount refunded
              </dt>
              <dd className="text-lg font-semibold text-foreground">{amount}</dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <CreditCard className="size-4" aria-hidden="true" />
                Refund method
              </dt>
              <dd className="text-base text-foreground">{REFUND.method}</dd>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="size-4" aria-hidden="true" />
                When the customer will see it
              </dt>
              <dd className="text-base text-foreground">
                Between {dateFormatter.format(earliest)} and {dateFormatter.format(latest)}.
              </dd>
              <dd className="text-sm text-muted-foreground">
                Banks post refunds within {REFUND.minBusinessDays} to {REFUND.maxBusinessDays} business
                days. The exact day depends on the card issuer.
              </dd>
            </div>
          </dl>
        </CardContent>

        <CardFooter>
          <Button asChild>
            <a href={orderHref}>
              <ArrowLeft />
              Back to order {ORDER.number}
            </a>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
