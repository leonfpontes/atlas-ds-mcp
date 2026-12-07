import { useState } from "react"
import { ArrowRight, Leaf, X } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const STORE_NAME = "Fernhill Market"

const PROMOTION = {
  eyebrow: "Autumn harvest",
  headline: "20% off autumn produce this week",
  description:
    "Squash, apples, pears, root vegetables and more from local growers. Offer ends Sunday.",
  ctaLabel: "Shop the offer",
  discountLabel: "20% off",
  endsLabel: "Ends Sunday",
  successMessage: "Autumn produce offer applied: 20% off this week",
}

export default function SeasonalPromotionBanner() {
  const [isDismissed, setIsDismissed] = useState(false)

  if (isDismissed) {
    return null
  }

  const handleShopOffer = () => {
    toast.success(PROMOTION.successMessage)
  }

  return (
    <section
      role="region"
      aria-labelledby="seasonal-promotion-headline"
      className="relative w-full border-b bg-primary text-primary-foreground"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-4 sm:items-center">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15"
          >
            <Leaf className="size-5" />
          </div>

          <div className="flex flex-col gap-1 pr-8 sm:pr-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-primary-foreground/80">
                {STORE_NAME} · {PROMOTION.eyebrow}
              </span>
              <Badge
                variant="secondary"
                className="rounded-full px-2 py-0 text-xs font-semibold"
              >
                {PROMOTION.discountLabel}
              </Badge>
            </div>

            <h2
              id="seasonal-promotion-headline"
              className="text-base font-semibold leading-snug sm:text-lg"
            >
              {PROMOTION.headline}
            </h2>

            <p className="text-sm text-primary-foreground/80">
              {PROMOTION.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:shrink-0">
          <span className="whitespace-nowrap text-sm text-primary-foreground/80">
            {PROMOTION.endsLabel}
          </span>
          <Button
            type="button"
            variant="secondary"
            onClick={handleShopOffer}
            className="whitespace-nowrap"
          >
            {PROMOTION.ctaLabel}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsDismissed(true)}
        aria-label="Dismiss seasonal promotion"
        className="absolute right-2 top-2 inline-flex size-8 items-center justify-center rounded-md text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60 sm:right-4 sm:top-1/2 sm:-translate-y-1/2"
      >
        <X className="size-4" />
      </button>
    </section>
  )
}
