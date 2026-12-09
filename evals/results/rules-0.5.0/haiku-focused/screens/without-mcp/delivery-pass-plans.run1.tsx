import { useState } from "react"
import { Check } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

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
    description: "Occasional top-ups for a small household.",
    price: 4.99,
    perks: [
      "Delivery on orders over $35",
      "Two-hour delivery windows",
      "Standard substitutions",
    ],
  },
  {
    id: "household",
    name: "Household",
    description: "Weekly shops with fewer delivery fees.",
    price: 9.99,
    recommended: true,
    perks: [
      "Free delivery on orders over $50",
      "Same-day delivery before 6 pm",
      "Priority slots at peak times",
      "Free substitution review by chat",
    ],
  },
  {
    id: "family-plus",
    name: "Family Plus",
    description: "Frequent deliveries for large households.",
    price: 14.99,
    perks: [
      "Unlimited free delivery",
      "Express one-hour delivery",
      "Dedicated support line",
      "Early access to seasonal ranges",
    ],
  },
]

export default function DeliveryPassPlans() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const handleChoosePlan = (plan: DeliveryPlan) => {
    setSelectedId(plan.id)
    toast.success(`${plan.name} delivery pass selected`, {
      description: `$${plan.price.toFixed(2)} per month. You can change this at any time.`,
    })
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground">
          Delivery passes
        </h2>
        <p className="mt-2 text-muted-foreground">
          Choose the plan that fits how often you shop with Fernhill Market.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:items-stretch">
        {DELIVERY_PLANS.map((plan) => {
          const isSelected = selectedId === plan.id

          return (
            <Card
              key={plan.id}
              className={
                plan.recommended
                  ? "relative flex flex-col border-primary ring-2 ring-primary shadow-lg md:-my-4 md:scale-105"
                  : "flex flex-col"
              }
            >
              {plan.recommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge>Recommended</Badge>
                </div>
              )}

              <CardHeader>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-foreground">
                    ${plan.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-muted-foreground">/ month</span>
                </div>

                <ul className="flex flex-col gap-3">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-3 text-sm">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span className="text-foreground">{perk}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full"
                  variant={plan.recommended ? "default" : "outline"}
                  onClick={() => handleChoosePlan(plan)}
                  aria-pressed={isSelected}
                >
                  {isSelected ? "Selected" : `Choose ${plan.name}`}
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
