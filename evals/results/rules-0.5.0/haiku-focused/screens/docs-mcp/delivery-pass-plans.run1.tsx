import { useState } from "react"
import { Check } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"

type DeliveryPlan = {
  id: string
  name: string
  description: string
  price: number
  perks: string[]
  recommended?: boolean
}

const CURRENCY = "€"

const DELIVERY_PLANS: DeliveryPlan[] = [
  {
    id: "essential",
    name: "Essential",
    description: "For the occasional weekly shop.",
    price: 4.99,
    perks: [
      "Free delivery on orders over €40",
      "Two-hour delivery windows",
      "Live order tracking",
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
      "Same-day delivery before 14:00",
      "Live order tracking",
      "Priority slots at peak times",
    ],
  },
  {
    id: "family",
    name: "Family",
    description: "For larger households with frequent top-up orders.",
    price: 14.99,
    perks: [
      "Free delivery on every order",
      "Same-day delivery before 18:00",
      "Priority slots at peak times",
      "Up to four linked accounts",
    ],
  },
]

export default function DeliveryPassPlansSection() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <section
      aria-labelledby="delivery-pass-heading"
      className="mx-auto w-full max-w-5xl space-y-8 p-6"
    >
      <header className="space-y-2 text-center">
        <h2
          id="delivery-pass-heading"
          className="text-2xl font-semibold text-foreground"
        >
          Delivery Pass plans
        </h2>
        <p className="text-muted-foreground">
          Pick the plan that matches how often you shop with Fernhill Market.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {DELIVERY_PLANS.map((plan) => {
          const isSelected = plan.id === selectedId

          return (
            <Card
              key={plan.id}
              className={
                plan.recommended ? "border-2 border-primary" : undefined
              }
            >
              <CardHeader className="space-y-3">
                <div className="flex min-h-6 items-center justify-between gap-2">
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  {plan.recommended ? (
                    <Badge variant="default">Recommended</Badge>
                  ) : null}
                </div>
                <CardDescription>{plan.description}</CardDescription>
                <p className="flex items-baseline gap-1 text-foreground">
                  <span className="text-4xl font-semibold tabular-nums">
                    {CURRENCY}
                    {plan.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-muted-foreground">/ month</span>
                </p>
              </CardHeader>

              <CardContent className="flex-1">
                <ul className="space-y-3 text-sm text-foreground">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-primary"
                      />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                {isSelected ? (
                  <Button
                    variant="secondary"
                    className="w-full"
                    aria-pressed="true"
                    onClick={() => setSelectedId(null)}
                  >
                    <Check aria-hidden="true" />
                    Selected: {plan.name}
                  </Button>
                ) : (
                  <Button
                    variant={plan.recommended ? "default" : "outline"}
                    className="w-full"
                    aria-pressed="false"
                    onClick={() => setSelectedId(plan.id)}
                  >
                    Choose {plan.name}
                  </Button>
                )}
              </CardFooter>
            </Card>
          )
        })}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Prices include VAT. You can change or cancel your plan at any time.
      </p>
    </section>
  )
}
