import { useState } from "react"
import { Leaf, X } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const STORE_NAME = "Fernhill Market"

const PROMOTION = {
  eyebrow: "Autumn Harvest Week",
  headline: "20% off all autumn produce",
  description:
    "Apples, pears, squash, root vegetables and fresh greens from local growers. Offer valid in store and online through Sunday.",
  badgeLabel: "Ends Sunday",
  ctaLabel: "Shop the offer",
  discountPercent: 20,
  categories: ["Apples & pears", "Squash", "Root vegetables", "Leafy greens"],
} as const

export default function SeasonalPromotionBanner() {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) {
    return null
  }

  const handleShopOffer = () => {
    toast.success(`${PROMOTION.discountPercent}% off autumn produce applied`, {
      description: `Browse ${PROMOTION.categories.join(", ")} at ${STORE_NAME}.`,
    })
  }

  return (
    <section
      aria-labelledby="seasonal-promo-heading"
      className="relative w-full border-b bg-primary text-primary-foreground"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 lg:px-8">
        <div className="flex items-start gap-4 sm:items-center">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10"
          >
            <Leaf className="size-5" />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-primary-foreground/80">
                {PROMOTION.eyebrow}
              </span>
              <Badge
                variant="secondary"
                className="bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/20"
              >
                {PROMOTION.badgeLabel}
              </Badge>
            </div>
            <h2
              id="seasonal-promo-heading"
              className="text-lg font-semibold leading-tight sm:text-xl"
            >
              {PROMOTION.headline}
            </h2>
            <p className="max-w-2xl text-sm text-primary-foreground/85">
              {PROMOTION.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={handleShopOffer}
            className="w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 sm:w-auto"
          >
            {PROMOTION.ctaLabel}
          </Button>
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setIsVisible(false)}
        aria-label="Dismiss promotion banner"
        className="absolute right-2 top-2 size-8 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground sm:right-4 sm:top-1/2 sm:-translate-y-1/2"
      >
        <X className="size-4" />
      </Button>
    </section>
  )
}
