import { useEffect } from "react"
import { ArrowLeft, CalendarClock, CircleCheck, CreditCard, Wallet } from "lucide-react"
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

const REFUND = {
  amount: "$84.00",
  method: "Visa ending in 4242",
  timing: "Within 5 to 10 business days",
  expectedBy: "Expected by December 17, 2026. The exact day depends on the card issuer.",
}

const ORDER = {
  number: "FM-10482",
  href: "/orders/FM-10482",
}

const DETAILS = [
  {
    label: "Amount",
    value: REFUND.amount,
    hint: "Refunded to the original payment",
    Icon: Wallet,
  },
  {
    label: "Method",
    value: REFUND.method,
    hint: "Card refunds go back to the card that paid",
    Icon: CreditCard,
  },
  {
    label: "When the customer will see it",
    value: REFUND.timing,
    hint: REFUND.expectedBy,
    Icon: CalendarClock,
  },
]

export default function RefundSuccess() {
  useEffect(() => {
    // Same id on every run, so Strict Mode or a remount updates the toast instead of stacking a second one.
    toast.success(`Refund of ${REFUND.amount} issued`, {
      id: `refund-${ORDER.number}`,
    })
  }, [])

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <div>
            <Badge variant="success">
              <CircleCheck />
              Refunded
            </Badge>
          </div>
          <CardTitle>Refund issued</CardTitle>
          <CardDescription>Order {ORDER.number}</CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="flex flex-col gap-5">
            {DETAILS.map(({ label, value, hint, Icon }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                />
                <div className="flex flex-col gap-1">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="font-medium text-card-foreground">{value}</dd>
                  <dd className="text-sm text-muted-foreground">{hint}</dd>
                </div>
              </div>
            ))}
          </dl>
        </CardContent>

        <CardFooter>
          <Button variant="outline" asChild>
            <a href={ORDER.href}>
              <ArrowLeft />
              Back to order {ORDER.number}
            </a>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
