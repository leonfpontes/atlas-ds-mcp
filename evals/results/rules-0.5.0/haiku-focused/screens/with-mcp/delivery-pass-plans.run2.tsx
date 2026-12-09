import { Check } from "lucide-react"
import { toast } from "sonner"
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

const PLANS = [
  {
    id: "essential",
    name: "Essential",
    description: "Free delivery on orders over €40 for occasional shoppers.",
    price: "€4.90",
    period: "per month",
    perks: [
      "Free delivery on orders over €40",
      "Delivery windows of 2 hours",
      "Order tracking by text message",
    ],
    recommended: false,
  },
  {
    id: "plus",
    name: "Plus",
    description: "Unlimited free delivery for households that shop every week.",
    price: "€9.90",
    period: "per month",
    perks: [
      "Unlimited free delivery, no minimum",
      "Same-day slots until 9 pm",
      "Priority support by chat",
      "Early access to seasonal produce",
    ],
    recommended: true,
  },
  {
    id: "family",
    name: "Family",
    description: "Plus for up to five people, with one shared account.",
    price: "€14.90",
    period: "per month",
    perks: [
      "Everything in Plus",
      "Shared account for up to five people",
      "Scheduled weekly deliveries",
      "Monthly budget report",
    ],
    recommended: false,
  },
]

export default function DeliveryPassPlans() {
  return (
    <section aria-labelledby="delivery-pass-title" className="mx-auto w-full max-w-6xl p-6">
      <div className="mb-8 flex flex-col gap-2">
        <h2 id="delivery-pass-title" className="text-2xl font-semibold text-foreground">
          Delivery passes
        </h2>
        <p className="text-muted-foreground">
          Pick a pass that fits how often you shop. You can change or cancel it at any time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <Card
            key={plan.id}
            className={
              plan.recommended
                ? "border-2 border-primary"
                : "border-border"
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
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold tabular-nums text-foreground">
                  {plan.price}
                </span>
                <span className="text-sm text-muted-foreground">{plan.period}</span>
              </div>

              <ul className="flex flex-col gap-3">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-sm text-foreground">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter>
              <Button
                className="w-full"
                variant={plan.recommended ? "default" : "outline"}
                onClick={() => toast.success(`${plan.name} pass selected`)}
              >
                Choose {plan.name}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  )
}
