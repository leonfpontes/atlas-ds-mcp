import { useState } from "react"
import { Check, Truck } from "lucide-react"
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

type Plan = {
  id: string
  name: string
  price: number
  description: string
  perks: string[]
  recommended?: boolean
}

const PLANS: Plan[] = [
  {
    id: "essentials",
    name: "Essentials",
    price: 4.99,
    description: "Occasional top-ups for a small household.",
    perks: [
      "Delivery on orders over $35",
      "Two-hour delivery windows",
      "Standard substitutions",
    ],
  },
  {
    id: "household",
    name: "Household",
    price: 9.99,
    description: "Regular weekly shopping with fewer delivery fees.",
    perks: [
      "Free delivery on orders over $25",
      "Same-day delivery before 6 pm",
      "Priority substitutions and refunds",
      "Schedule recurring orders",
    ],
    recommended: true,
  },
  {
    id: "family",
    name: "Family",
    price: 17.99,
    description: "Large baskets, early mornings and dedicated support.",
    perks: [
      "Free delivery on every order",
      "One-hour delivery windows",
      "Early-morning slots from 6 am",
      "Dedicated support line",
    ],
  },
]

export default function DeliveryPassPlans() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const choosePlan = (plan: Plan) => {
    setSelectedId(plan.id)
    toast.success(`${plan.name} delivery pass selected`, {
      description: `$${plan.price.toFixed(2)} per month. Your next delivery will use this plan.`,
    })
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Truck className="size-6" aria-hidden="true" />
        </div>
        <h2 className="text-3xl font-semibold tracking-tight text-foreground">
          Delivery pass plans
        </h2>
        <p className="mt-3 text-muted-foreground">
          Choose a monthly pass that fits how often you shop with Fernhill Market.
          Cancel or switch at any time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:items-stretch">
        {PLANS.map((plan) => {
          const isSelected = selectedId === plan.id

          return (
            <Card
              key={plan.id}
              className={[
                "relative flex flex-col transition-shadow",
                plan.recommended
                  ? "border-primary ring-2 ring-primary shadow-lg md:-my-4 md:scale-[1.03]"
                  : "border-border",
              ].join(" ")}
            >
              {plan.recommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="px-3 py-1">Recommended</Badge>
                </div>
              )}

              <CardHeader className="gap-2">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight text-foreground">
                    ${plan.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-muted-foreground">/ month</span>
                </div>

                <ul className="flex flex-col gap-3">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-3 text-sm text-foreground">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full"
                  variant={plan.recommended ? "default" : "outline"}
                  disabled={isSelected}
                  onClick={() => choosePlan(plan)}
                  aria-label={`Choose the ${plan.name} delivery pass`}
                >
                  {isSelected ? "Current plan" : "Choose plan"}
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
