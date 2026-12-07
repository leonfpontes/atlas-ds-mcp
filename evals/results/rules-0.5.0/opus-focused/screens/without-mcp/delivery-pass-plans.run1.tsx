import { useState } from "react";
import { Check, Leaf, Sparkles, Truck, Users } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Billing = "monthly" | "annual";

type Plan = {
  id: string;
  name: string;
  tagline: string;
  icon: typeof Truck;
  monthly: number;
  annual: number;
  recommended?: boolean;
  perks: string[];
};

const PLANS: Plan[] = [
  {
    id: "basic",
    name: "Essentials Pass",
    tagline: "For the occasional top-up shop.",
    icon: Truck,
    monthly: 4.99,
    annual: 49,
    perks: [
      "Free delivery on orders over $50",
      "Standard 2-hour delivery windows",
      "Member-only weekly deals",
      "Cancel anytime",
    ],
  },
  {
    id: "plus",
    name: "Plus Pass",
    tagline: "Our most loved plan for weekly shoppers.",
    icon: Sparkles,
    monthly: 9.99,
    annual: 99,
    recommended: true,
    perks: [
      "Free delivery on orders over $30",
      "1-hour delivery windows, booked up to 7 days ahead",
      "5% back in Fernhill credit on every order",
      "Free same-day delivery twice a month",
      "Priority customer support",
    ],
  },
  {
    id: "family",
    name: "Family Pass",
    tagline: "Big baskets, shared across your household.",
    icon: Users,
    monthly: 14.99,
    annual: 149,
    perks: [
      "Free delivery on every order, no minimum",
      "Unlimited same-day delivery",
      "Up to 4 household members",
      "7% back in Fernhill credit on every order",
      "Free monthly box of seasonal produce",
    ],
  },
];

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

export default function DeliveryPassPlans() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function choosePlan(plan: Plan) {
    setSelectedId(plan.id);
    const price =
      billing === "monthly"
        ? `${formatPrice(plan.monthly)}/month`
        : `${formatPrice(plan.annual)}/year`;
    toast.success(`${plan.name} selected`, {
      description: `You'll be billed ${price}. Your first delivery is on us.`,
    });
  }

  return (
    <section
      aria-labelledby="delivery-pass-heading"
      className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16"
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
        <Badge variant="secondary" className="gap-1">
          <Leaf className="size-3.5" aria-hidden="true" />
          Fernhill Market Delivery Pass
        </Badge>
        <h2
          id="delivery-pass-heading"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Fresh groceries, delivered for less
        </h2>
        <p className="text-muted-foreground">
          Pick the pass that fits how you shop. Every plan includes farm-fresh
          produce and contact-free delivery.
        </p>

        <ToggleGroup
          type="single"
          variant="outline"
          value={billing}
          onValueChange={(value) => {
            if (value) setBilling(value as Billing);
          }}
          aria-label="Billing period"
          className="mt-2"
        >
          <ToggleGroupItem value="monthly" className="px-4">
            Monthly
          </ToggleGroupItem>
          <ToggleGroupItem value="annual" className="gap-2 px-4">
            Annual
            <span className="text-xs font-medium text-primary">Save ~17%</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3 md:items-stretch">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isSelected = selectedId === plan.id;
          const price = billing === "monthly" ? plan.monthly : plan.annual;
          const perMonth = plan.annual / 12;

          return (
            <Card
              key={plan.id}
              aria-labelledby={`plan-${plan.id}-name`}
              className={[
                "relative flex flex-col",
                plan.recommended
                  ? "border-primary shadow-lg ring-1 ring-primary md:-my-3 md:py-9"
                  : "",
                isSelected && !plan.recommended ? "border-primary" : "",
              ].join(" ")}
            >
              {plan.recommended && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 gap-1 px-3">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Recommended
                </Badge>
              )}

              <CardHeader className="gap-3">
                <div
                  className={[
                    "flex size-10 items-center justify-center rounded-lg",
                    plan.recommended
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground",
                  ].join(" ")}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <CardTitle id={`plan-${plan.id}-name`} className="text-xl">
                  {plan.name}
                </CardTitle>
                <CardDescription>{plan.tagline}</CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-6">
                <div>
                  <p className="flex items-baseline gap-1">
                    <span className="text-4xl font-semibold tracking-tight">
                      {formatPrice(price)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      /{billing === "monthly" ? "month" : "year"}
                    </span>
                  </p>
                  <p className="mt-1 h-5 text-sm text-muted-foreground">
                    {billing === "annual"
                      ? `Just ${formatPrice(perMonth)} a month, billed yearly`
                      : "Billed monthly, cancel anytime"}
                  </p>
                </div>

                <Separator />

                <ul className="flex flex-col gap-3" aria-label={`${plan.name} perks`}>
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Check className="size-3.5" aria-hidden="true" />
                      </span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="mt-auto">
                <Button
                  className="w-full"
                  size="lg"
                  variant={plan.recommended ? "default" : "outline"}
                  aria-pressed={isSelected}
                  onClick={() => choosePlan(plan)}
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
          );
        })}
      </div>

      <p className="mt-10 text-center text-sm text-muted-foreground">
        Prices include tax. Delivery available within Fernhill Market service
        areas. Switch or cancel your pass at any time from your account.
      </p>
    </section>
  );
}
