import { Check } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"

type DeliveryPlan = {
  id: string
  name: string
  description: string
  price: number
  perks: string[]
  recommended?: boolean
}

const DELIVERY_PLANS: DeliveryPlan[] = [
  {
    id: "essentials",
    name: "Essentials",
    description: "For a weekly top-up of groceries.",
    price: 4.99,
    perks: [
      "Free delivery on orders over $40",
      "Delivery windows the same day",
      "Cancel or change an order until 2 hours before",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    description: "For households that shop several times a week.",
    price: 9.99,
    recommended: true,
    perks: [
      "Free delivery on every order",
      "Priority slots, booked 48 hours ahead",
      "Substitutions chosen by you, not by the picker",
      "Fresh produce guarantee with a refund",
    ],
  },
  {
    id: "family",
    name: "Family",
    description: "For large baskets and shared accounts.",
    price: 14.99,
    perks: [
      "Free delivery on every order, up to 3 addresses",
      "Early access to the 6 a.m. delivery window",
      "Shared account for up to 5 members",
      "Dedicated support line, open 7 days a week",
    ],
  },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function DeliveryPassPlans() {
  const handleChoose = (plan: DeliveryPlan) => {
    toast.success(`${plan.name} pass selected`, {
      description: `${currency.format(plan.price)} a month, starting with your next order.`,
    })
  }

  return (
    <section aria-labelledby="delivery-pass-heading" className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="mb-10 max-w-2xl">
        <h2 id="delivery-pass-heading" className="text-2xl font-semibold text-foreground">
          Delivery pass plans
        </h2>
        <p className="mt-2 text-muted-foreground">
          Pick the pass that matches how often you shop at Fernhill Market. You can change or cancel it at any time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {DELIVERY_PLANS.map((plan) => (
          <Card
            key={plan.id}
            className={
              plan.recommended
                ? "flex flex-col border-2 border-primary"
                : "flex flex-col"
            }
          >
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                {plan.recommended ? <Badge>Recommended</Badge> : null}
              </div>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col gap-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-semibold text-foreground">
                  {currency.format(plan.price)}
                </span>
                <span className="text-muted-foreground">/ month</span>
              </div>

              <ul className="flex flex-col gap-3">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-sm text-foreground">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter>
              <Button
                className="w-full"
                variant={plan.recommended ? "default" : "outline"}
                onClick={() => handleChoose(plan)}
              >
                Choose {plan.name} pass
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Toaster />
    </section>
  )
}
