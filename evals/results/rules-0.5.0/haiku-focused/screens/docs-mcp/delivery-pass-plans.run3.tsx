import { useState } from "react"
import { Check } from "lucide-react"
import { toast } from "sonner"

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Toaster } from "@/components/ui/sonner"

type Plan = {
  id: string
  name: string
  description: string
  price: number
  recommended?: boolean
  perks: string[]
}

const PLANS: Plan[] = [
  {
    id: "essentials",
    name: "Essentials",
    description: "Weekly delivery for a small household.",
    price: 4.99,
    perks: [
      "Free delivery on orders over $60",
      "One delivery window per day",
      "Order up to 14 days ahead",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    description: "Frequent deliveries for busy weeks.",
    price: 9.99,
    recommended: true,
    perks: [
      "Free delivery on every order",
      "Priority delivery windows, same day",
      "Order up to 30 days ahead",
      "Free substitutions on fresh produce",
    ],
  },
  {
    id: "family",
    name: "Family",
    description: "Unlimited deliveries for the whole home.",
    price: 17.99,
    perks: [
      "Free delivery on every order",
      "Up to 4 linked accounts",
      "Early access to seasonal stock",
      "Dedicated support line",
    ],
  },
]

export default function DeliveryPassPlans() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const choosePlan = (plan: Plan) => {
    setSelectedId(plan.id)
    toast.success(`${plan.name} delivery pass selected`, {
      description: `$${plan.price.toFixed(2)} per month, starting with your next order.`,
    })
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-12">
      <Toaster />

      <header className="mb-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground">
          Delivery passes
        </h2>
        <p className="mt-2 text-muted-foreground">
          Pick the pass that fits how often you shop with Fernhill Market.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isSelected = selectedId === plan.id

          return (
            <Card
              key={plan.id}
              className={
                plan.recommended
                  ? "relative border-primary ring-1 ring-primary"
                  : "relative"
              }
            >
              <CardHeader>
                {plan.recommended && (
                  <div>
                    <Badge variant="info">Recommended</Badge>
                  </div>
                )}
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tabular-nums text-foreground">
                    ${plan.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-muted-foreground">/ month</span>
                </div>

                <ul className="flex flex-col gap-3">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2 text-sm">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-success"
                        aria-hidden="true"
                      />
                      <span className="text-foreground">{perk}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="flex-col items-stretch gap-2">
                <Button
                  variant={plan.recommended ? "default" : "outline"}
                  className="w-full"
                  onClick={() => choosePlan(plan)}
                >
                  {isSelected ? `${plan.name} selected` : `Choose ${plan.name}`}
                </Button>
                {isSelected && (
                  <p className="text-center text-xs text-muted-foreground">
                    Starts with your next order.
                  </p>
                )}
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
