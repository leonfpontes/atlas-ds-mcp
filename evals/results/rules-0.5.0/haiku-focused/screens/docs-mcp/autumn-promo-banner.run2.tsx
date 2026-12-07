import { Leaf, ArrowRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const PROMOTION = {
  badge: "Autumn harvest",
  title: "20% off autumn produce this week",
  description:
    "Apples, pears, squash and root vegetables from our local growers. Offer ends Sunday at closing.",
  ctaLabel: "Shop the autumn offer",
  ctaHref: "#autumn-produce",
}

export default function Page() {
  return (
    <section
      aria-labelledby="promo-banner-title"
      className="w-full bg-primary text-primary-foreground"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-center gap-2">
            <Leaf className="size-5 shrink-0" aria-hidden="true" />
            <Badge variant="secondary">{PROMOTION.badge}</Badge>
          </div>
          <div className="flex flex-col gap-1">
            <h2
              id="promo-banner-title"
              className="text-base font-semibold leading-snug sm:text-lg"
            >
              {PROMOTION.title}
            </h2>
            <p className="text-sm opacity-90">{PROMOTION.description}</p>
          </div>
        </div>

        <Button variant="secondary" asChild className="w-full shrink-0 sm:w-auto">
          <a href={PROMOTION.ctaHref}>
            {PROMOTION.ctaLabel}
            <ArrowRight aria-hidden="true" />
          </a>
        </Button>
      </div>
    </section>
  )
}
