import { Check } from "lucide-react"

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

type Plan = {
  id: string
  name: string
  description: string
  price: string
  perks: string[]
  recommended?: boolean
}

const PLANS: Plan[] = [
  {
    id: "basic",
    name: "Basic",
    description: "Occasional orders, delivered when you need them.",
    price: "$4.99",
    perks: [
      "Free delivery on orders over $60",
      "Delivery windows of two hours",
      "Order tracking by text message",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    description: "For weekly shops and fresh groceries.",
    price: "$9.99",
    recommended: true,
    perks: [
      "Free delivery on every order",
      "Same-day delivery before 2 p.m.",
      "Priority slots at peak hours",
      "5% off produce and bakery",
    ],
  },
  {
    id: "family",
    name: "Family",
    description: "For households that order every day.",
    price: "$14.99",
    perks: [
      "Free delivery on every order",
      "Up to four linked accounts",
      "Same-day delivery, all day",
      "10% off the whole basket",
    ],
  },
]

export default function DeliveryPassPlans() {
  return (
    <section aria-labelledby="delivery-pass-plans-title" className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="mb-8 max-w-2xl">
        <h2 id="delivery-pass-plans-title" className="text-2xl font-semibold text-foreground">
          Delivery pass plans
        </h2>
        <p className="mt-2 text-muted-foreground">
          Pick the pass that fits how often you shop. You can change or cancel it at any time.
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <li key={plan.id} className="flex">
            <Card
              className={
                plan.recommended
                  ? "flex w-full flex-col border-2 border-primary"
                  : "flex w-full flex-col"
              }
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  {plan.recommended ? <Badge variant="info">Recommended</Badge> : null}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-6">
                <p className="text-foreground">
                  <span className="text-4xl font-semibold tabular-nums">{plan.price}</span>
                  <span className="text-muted-foreground"> / month</span>
                </p>

                <ul className="flex flex-col gap-3">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  variant={plan.recommended ? "default" : "outline"}
                  className="w-full"
                >
                  Choose {plan.name}
                </Button>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}
