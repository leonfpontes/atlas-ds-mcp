import { useState } from "react";
import { Check, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Toaster } from "@/components/ui/sonner";

type Plan = {
  id: string;
  name: string;
  description: string;
  price: string;
  period: string;
  billingNote: string;
  perks: string[];
  recommended: boolean;
};

const PLANS: Plan[] = [
  {
    id: "monthly",
    name: "Monthly",
    description: "Try free delivery with no long commitment.",
    price: "£7.99",
    period: "per month",
    billingNote: "Billed monthly, cancel anytime",
    perks: [
      "Free delivery on orders over £40",
      "Weekday delivery slots",
      "Member prices on 200+ items",
    ],
    recommended: false,
  },
  {
    id: "annual",
    name: "Annual",
    description: "Our best value for regular weekly shops.",
    price: "£59",
    period: "per year",
    billingNote: "£4.92 a month, save 38%",
    perks: [
      "Free delivery on orders over £25",
      "Any day slots, including weekends",
      "Member prices on 200+ items",
      "Reserve slots up to 3 weeks ahead",
      "Priority customer support",
    ],
    recommended: true,
  },
  {
    id: "midweek",
    name: "Midweek",
    description: "Lower price if you shop Tuesday to Thursday.",
    price: "£34",
    period: "per year",
    billingNote: "£2.83 a month, billed yearly",
    perks: [
      "Free delivery on orders over £40",
      "Tuesday, Wednesday and Thursday slots",
      "Member prices on 200+ items",
    ],
    recommended: false,
  },
];

export default function DeliveryPassPlans() {
  const [chosenPlanId, setChosenPlanId] = useState<string | null>(null);

  const choosePlan = (plan: Plan) => {
    setChosenPlanId(plan.id);
    toast.success(`${plan.name} delivery pass chosen`);
  };

  return (
    <section aria-labelledby="delivery-pass-heading" className="bg-background px-4 py-12 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          <h2 id="delivery-pass-heading" className="text-3xl font-semibold tracking-tight">
            Fernhill Market delivery pass
          </h2>
          <p className="mt-3 text-muted-foreground">
            Pick a plan for free grocery delivery. Change or cancel your pass at any time from your account.
          </p>
        </header>

        <ul className="mt-10 grid gap-6 md:grid-cols-3 md:items-stretch">
          {PLANS.map((plan) => {
            const isChosen = chosenPlanId === plan.id;
            return (
              <li key={plan.id} className="flex">
                <Card
                  className={
                    plan.recommended
                      ? "relative flex w-full flex-col border-2 border-primary md:-my-3"
                      : "relative flex w-full flex-col"
                  }
                  aria-label={plan.recommended ? `${plan.name} plan, recommended` : `${plan.name} plan`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      {plan.recommended && (
                        <Badge>
                          <Star aria-hidden="true" />
                          Recommended
                        </Badge>
                      )}
                    </div>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col gap-6">
                    <div>
                      <p className="flex items-baseline gap-1">
                        <span className="text-4xl font-semibold tracking-tight">{plan.price}</span>
                        <span className="text-sm text-muted-foreground">{plan.period}</span>
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">{plan.billingNote}</p>
                    </div>

                    <ul className="flex flex-col gap-3 border-t border-border pt-6 text-sm" aria-label={`${plan.name} plan perks`}>
                      {plan.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter>
                    <Button
                      className="w-full"
                      size={plan.recommended ? "lg" : "default"}
                      variant={plan.recommended ? "default" : "outline"}
                      onClick={() => choosePlan(plan)}
                      aria-pressed={isChosen}
                    >
                      {isChosen && <Check aria-hidden="true" />}
                      {isChosen ? `${plan.name} plan chosen` : `Choose ${plan.name} plan`}
                    </Button>
                  </CardFooter>
                </Card>
              </li>
            );
          })}
        </ul>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          Prices include VAT. Orders under the minimum spend pay the standard £4.50 delivery fee.
        </p>
      </div>
      <Toaster />
    </section>
  );
}
