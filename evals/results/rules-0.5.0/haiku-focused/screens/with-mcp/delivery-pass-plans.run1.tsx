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

type Plan = {
  id: string
  name: string
  description: string
  price: string
  period: string
  perks: string[]
  recommended?: boolean
}

const PLANS: Plan[] = [
  {
    id: "basic",
    name: "Basic",
    description: "Occasional orders from your neighbourhood.",
    price: "€3.90",
    period: "per month",
    perks: [
      "Free delivery over €40",
      "Standard delivery window",
      "Order tracking",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    description: "For a weekly shop without the delivery fee worry.",
    price: "€7.90",
    period: "per month",
    perks: [
      "Free delivery on every order",
      "Priority delivery window",
      "Order tracking",
      "5% off fresh produce",
    ],
    recommended: true,
  },
  {
    id: "family",
    name: "Family",
    description: "Large baskets and a household that orders often.",
    price: "€12.90",
    period: "per month",
    perks: [
      "Free delivery on every order",
      "Same-day delivery before 18:00",
      "Dedicated support line",
      "5% off fresh produce",
      "Two accounts included",
    ],
  },
]

export default function DeliveryPassPlansSection() {
  const handleChoose = (plan: Plan) => {
    toast.success(`${plan.name} pass selected`)
  }

  return (
    <section
      aria-labelledby="delivery-pass-heading"
      className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6"
    >
      <Toaster position="bottom-right" />

      <div className="mx-auto mb-10 max-w-2xl text-center">
        <h2
          id="delivery-pass-heading"
          className="text-3xl font-semibold tracking-tight text-foreground"
        >
          Delivery pass plans
        </h2>
        <p className="mt-3 text-base text-muted-foreground">
          Pick the pass that matches how often you order from Fernhill Market.
          Change or cancel it at any time.
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <li key={plan.id} className="flex">
            <Card
              className={
                plan.recommended
                  ? "flex w-full flex-col border-2 border-primary ring-1 ring-primary"
                  : "flex w-full flex-col"
              }
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  {plan.recommended ? (
                    <Badge variant="info">Recommended</Badge>
                  ) : null}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-6">
                <p className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight text-foreground">
                    {plan.price}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {plan.period}
                  </span>
                </p>

                <div>
                  <h3 className="mb-3 text-sm font-medium text-foreground">
                    What is included
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {plan.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-2 text-sm text-foreground"
                      >
                        <Check
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-success"
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full"
                  variant={plan.recommended ? "default" : "outline"}
                  onClick={() => handleChoose(plan)}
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
