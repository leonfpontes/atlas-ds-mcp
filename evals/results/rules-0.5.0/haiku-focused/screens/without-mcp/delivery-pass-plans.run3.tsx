import { useState } from "react"
import { Check, Star } from "lucide-react"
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

interface DeliveryPlan {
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
    name: "Essentials Pass",
    description: "For occasional top-up shops and weekend stock-ups.",
    price: 6.99,
    perks: [
      "Free delivery on orders over $40",
      "Choose from scheduled delivery windows",
      "Standard customer support",
    ],
  },
  {
    id: "fernhill-plus",
    name: "Fernhill Plus",
    description: "Our most popular pass for busy weekly households.",
    price: 12.99,
    recommended: true,
    perks: [
      "Free delivery on orders over $20",
      "Priority booking for same-day slots",
      "Member prices on own-brand groceries",
      "Free replacements for damaged items",
    ],
  },
  {
    id: "family",
    name: "Family Pass",
    description: "Shared access for the whole household, with the lowest per-order cost.",
    price: 19.99,
    perks: [
      "Free delivery on every order over $25",
      "Up to four linked household accounts",
      "Priority booking for same-day slots",
      "Member prices on own-brand groceries",
      "Dedicated support line",
    ],
  },
]

export default function DeliveryPassPlans() {
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null)

  const handleChoosePlan = (plan: DeliveryPlan) => {
    setSelectedPlanId(plan.id)
    toast.success(`${plan.name} selected`, {
      description: `You will be billed $${plan.price.toFixed(2)} per month.`,
    })
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground">
          Delivery passes
        </h2>
        <p className="mt-3 text-base text-muted-foreground">
          Pick the pass that fits how often your household shops. Cancel or change it at any time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {DELIVERY_PLANS.map((plan) => {
          const isRecommended = Boolean(plan.recommended)
          const isSelected = selectedPlanId === plan.id

          return (
            <Card
              key={plan.id}
              className={
                isRecommended
                  ? "relative flex flex-col border-primary ring-2 ring-primary shadow-lg md:-translate-y-3"
                  : "flex flex-col"
              }
            >
              {isRecommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="gap-1 px-3 py-1">
                    <Star className="size-3.5" aria-hidden="true" />
                    Recommended
                  </Badge>
                </div>
              )}

              <CardHeader className="gap-2 pt-8">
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
                  type="button"
                  className="w-full"
                  variant={isRecommended ? "default" : "outline"}
                  aria-pressed={isSelected}
                  onClick={() => handleChoosePlan(plan)}
                >
                  {isSelected ? (
                    <>
                      <Check className="size-4" aria-hidden="true" />
                      Selected
                    </>
                  ) : (
                    `Choose ${plan.name}`
                  )}
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
