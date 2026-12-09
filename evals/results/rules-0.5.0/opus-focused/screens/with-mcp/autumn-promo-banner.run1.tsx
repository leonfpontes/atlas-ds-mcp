import { useState } from "react";
import { ArrowRight, Leaf, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PROMOTION = {
  store: "Fernhill Market",
  label: "This week only",
  title: "20% off autumn produce",
  description:
    "Squash, apples, pears, mushrooms and root vegetables from our local growers.",
  validity: "Offer ends Sunday, 26 October",
  ctaLabel: "Shop autumn produce",
  ctaHref: "/offers/autumn-produce",
};

export default function SeasonalPromotionBanner() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <section
      aria-label={`${PROMOTION.store} seasonal promotion`}
      className="w-full border-b border-border bg-muted text-foreground"
    >
      <div className="mx-auto flex max-w-6xl items-start gap-4 px-4 py-4 sm:items-center sm:px-6">
        <div
          aria-hidden="true"
          className="hidden size-12 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground sm:flex"
        >
          <Leaf className="size-6" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{PROMOTION.label}</Badge>
              <span className="text-sm text-muted-foreground">
                {PROMOTION.validity}
              </span>
            </div>
            <h2 className="text-lg font-semibold leading-tight sm:text-xl">
              {PROMOTION.title}
            </h2>
            <p className="text-sm text-muted-foreground">
              {PROMOTION.description}
            </p>
          </div>

          <Button asChild className="shrink-0 self-start sm:self-center">
            <a href={PROMOTION.ctaHref}>
              {PROMOTION.ctaLabel}
              <ArrowRight aria-hidden="true" />
            </a>
          </Button>
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Dismiss promotion"
          className="shrink-0"
          onClick={() => setVisible(false)}
        >
          <X />
        </Button>
      </div>
    </section>
  );
}
