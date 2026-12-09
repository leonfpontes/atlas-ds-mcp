import { useState } from "react"
import { ArrowRight, Leaf, X } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const PROMOTION = {
  badge: "Autumn Harvest",
  discountPercent: 20,
  headline: "20% off autumn produce this week",
  description:
    "Squash, apples, pears, root vegetables and more from our local growers. Offer ends Sunday at closing.",
  endsOn: "Sunday",
  ctaLabel: "Shop the offer",
  ctaHref: "/collections/autumn-produce",
  eligibleItems: 84,
}

export default function SeasonalPromotionBanner() {
  const [isDismissed, setIsDismissed] = useState(false)

  if (isDismissed) {
    return null
  }

  const handleShopClick = () => {
    toast.success(`${PROMOTION.discountPercent}% off applied in your cart at checkout`, {
      description: `${PROMOTION.eligibleItems} autumn items are eligible through ${PROMOTION.endsOn}.`,
    })
    window.location.href = PROMOTION.ctaHref
  }

  return (
    <section
      role="region"
      aria-label="Seasonal promotion"
      className="relative w-full border-b bg-primary text-primary-foreground"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-4">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15"
          >
            <Leaf className="size-5" />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="uppercase tracking-wide"
              >
                {PROMOTION.badge}
              </Badge>
              <span className="text-xs font-medium opacity-90">
                Ends {PROMOTION.endsOn}
              </span>
            </div>

            <h2 className="text-base font-semibold leading-snug sm:text-lg">
              {PROMOTION.headline}
            </h2>

            <p className="max-w-2xl text-sm opacity-90">
              {PROMOTION.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            variant="secondary"
            size="lg"
            onClick={handleShopClick}
            className="w-full sm:w-auto"
          >
            {PROMOTION.ctaLabel}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsDismissed(true)}
        aria-label="Dismiss promotion banner"
        className="absolute right-2 top-2 rounded-md p-1 opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60 sm:right-4 sm:top-1/2 sm:-translate-y-1/2"
      >
        <X className="size-4" />
      </button>
    </section>
  )
}
