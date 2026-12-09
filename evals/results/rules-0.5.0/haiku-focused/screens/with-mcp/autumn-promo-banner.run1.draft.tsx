import { Leaf } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const OFFER = {
  store: "Fernhill Market",
  discount: "20% off",
  headline: "Autumn produce is on sale this week",
  description:
    "Apples, pears, squash and root vegetables from local growers, 20% off at checkout.",
  examples: ["Honeycrisp apples", "Butternut squash", "Red pears", "Carrots"],
  ctaLabel: "Shop autumn produce",
  ctaHref: "#autumn-produce",
}

export default function SeasonalPromoBanner() {
  return (
    <section
      aria-labelledby="promo-banner-title"
      className="w-full border-b border-border bg-secondary text-secondary-foreground"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Leaf className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">{OFFER.discount}</Badge>
              <span className="text-sm font-medium text-muted-foreground">
                {OFFER.store}
              </span>
            </div>
            <h2
              id="promo-banner-title"
              className="text-base font-semibold text-foreground"
            >
              {OFFER.headline}
            </h2>
            <p className="text-sm text-muted-foreground">{OFFER.description}</p>
            <p className="text-xs text-text-subtle">
              {OFFER.examples.join(" · ")}
            </p>
          </div>
        </div>

        <Button asChild size="lg" className="shrink-0">
          <a href={OFFER.ctaHref}>{OFFER.ctaLabel}</a>
        </Button>
      </div>
    </section>
  )
}
