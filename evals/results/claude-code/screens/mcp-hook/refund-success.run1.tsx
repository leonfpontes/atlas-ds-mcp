import { useEffect } from "react"
import { CircleCheck, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"

const REFUND = {
  orderNumber: "FM-10482",
  orderUrl: "/orders/FM-10482",
  amount: "€42.50",
  method: "Visa ending in 4242",
  initiatedOn: "7 December 2026",
  customerWindow: "5 to 10 business days",
  expectedBy: "17 December 2026",
}

export default function RefundSuccessScreen() {
  useEffect(() => {
    toast.success("Refund issued")
  }, [])

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <Toaster />

      <Card>
        <CardHeader>
          <Badge variant="success" className="w-fit">
            <CircleCheck aria-hidden="true" />
            Refund issued
          </Badge>
          <CardTitle>
            Refunded {REFUND.amount} for order {REFUND.orderNumber}
          </CardTitle>
          <CardDescription>
            The refund was sent on {REFUND.initiatedOn}. Your customer will
            see it within {REFUND.customerWindow}.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="text-muted-foreground">Amount</dt>
            <dd className="font-medium">{REFUND.amount}</dd>

            <dt className="text-muted-foreground">Method</dt>
            <dd className="font-medium">{REFUND.method}</dd>

            <dt className="text-muted-foreground">Customer sees it</dt>
            <dd className="font-medium">
              By {REFUND.expectedBy} ({REFUND.customerWindow})
            </dd>
          </dl>
        </CardContent>

        <CardFooter>
          <Button variant="outline" asChild>
            <a href={REFUND.orderUrl}>
              <ArrowLeft aria-hidden="true" />
              Back to order {REFUND.orderNumber}
            </a>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
