import { ArrowLeft, CircleCheck, Clock, CreditCard } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const REFUND = {
  orderNumber: "1048",
  orderHref: "/orders/1048",
  amountCents: 4200,
  currency: "USD",
  method: "Original card",
  cardLabel: "Visa ending 4242",
  issuedOn: "7 May 2025",
  expectedBy: "21 May 2025",
  timing: "5 to 10 business days, depending on your bank",
  reason: "Item returned: ceramic mug, chipped on arrival",
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: REFUND.currency,
})

export default function RefundConfirmationPage() {
  const amount = currencyFormatter.format(REFUND.amountCents / 100)

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 bg-background p-6 text-foreground">
      <Breadcrumb aria-label="Breadcrumb">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/orders">Orders</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={REFUND.orderHref}>
              #{REFUND.orderNumber}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Refund</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Alert variant="success">
        <CircleCheck />
        <AlertTitle>Refund of {amount} issued</AlertTitle>
        <AlertDescription>
          The refund for order #{REFUND.orderNumber} is on its way to the
          customer. Nothing more is needed from you.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Refund details
            <Badge variant="success">
              <CircleCheck />
              Refunded
            </Badge>
          </CardTitle>
          <CardDescription>Issued on {REFUND.issuedOn}</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Amount</dt>
              <dd className="text-lg font-semibold tabular-nums">{amount}</dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Method</dt>
              <dd className="flex items-center gap-2">
                <CreditCard className="size-4 text-muted-foreground" />
                <span>
                  {REFUND.method}: {REFUND.cardLabel}
                </span>
              </dd>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <dt className="text-sm text-muted-foreground">
                When the customer will see it
              </dt>
              <dd className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span>
                  Expected by {REFUND.expectedBy}. It takes {REFUND.timing}.
                </span>
              </dd>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <dt className="text-sm text-muted-foreground">Reason</dt>
              <dd>{REFUND.reason}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div>
        <Button asChild>
          <a href={REFUND.orderHref}>
            <ArrowLeft />
            Back to order #{REFUND.orderNumber}
          </a>
        </Button>
      </div>
    </div>
  )
}
