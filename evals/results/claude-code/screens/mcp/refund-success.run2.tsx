import { useEffect, useRef } from "react"
import { ArrowLeft, CircleCheck, Clock, CreditCard, Receipt } from "lucide-react"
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
  id: "RF-20418",
  amountMinor: 4250,
  currency: "USD",
  method: "Visa ending in 4242",
  visibleFrom: "Dec 14 – Dec 18, 2026",
}

const ORDER = {
  number: "FM-10482",
  href: "/orders/FM-10482",
}

const amountFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: REFUND.currency,
})

export default function RefundSuccess() {
  const toasted = useRef(false)
  const amount = amountFormatter.format(REFUND.amountMinor / 100)

  useEffect(() => {
    if (toasted.current) return
    toasted.current = true
    toast.success(`Refund of ${amount} issued`)
  }, [amount])

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Receipt className="size-5 text-muted-foreground" aria-hidden="true" />
              Refund issued
            </CardTitle>
            <Badge variant="success">
              <CircleCheck aria-hidden="true" />
              Refunded
            </Badge>
          </div>
          <CardDescription>
            Refund {REFUND.id} for order {ORDER.number} has been sent to the bank.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="divide-y divide-border">
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <Receipt className="size-4" aria-hidden="true" />
                Amount
              </dt>
              <dd className="text-right text-lg font-semibold tabular-nums">{amount}</dd>
            </div>

            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <CreditCard className="size-4" aria-hidden="true" />
                Method
              </dt>
              <dd className="text-right font-medium">{REFUND.method}</dd>
            </div>

            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <Clock className="size-4" aria-hidden="true" />
                Customer sees it
              </dt>
              <dd className="text-right font-medium">
                {REFUND.visibleFrom}
                <span className="block text-sm font-normal text-muted-foreground">
                  Banks can take 5 to 10 business days to post a refund.
                </span>
              </dd>
            </div>
          </dl>
        </CardContent>

        <CardFooter className="justify-end">
          <Button asChild>
            <a href={ORDER.href}>
              <ArrowLeft aria-hidden="true" />
              Back to order {ORDER.number}
            </a>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
