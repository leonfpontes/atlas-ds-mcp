import { useState } from "react"
import { ArrowRight, Leaf, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const OFFER = {
  discount: "20% off",
  headline: "Autumn produce is 20% off this week",
  description:
    "Apples, squash, pears and root vegetables from our local growers. Offer ends Sunday at closing.",
  label: "This week only",
  href: "#autumn-produce",
}

export default function SeasonalPromoBanner() {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) {
    return null
  }

  return (
    <section
      aria-labelledby="seasonal-promo-title"
      className="w-full border-b border-border bg-muted text-foreground"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-card text-success">
            <Leaf className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{OFFER.label}</Badge>
              <span className="text-sm font-semibold text-primary">
                {OFFER.discount}
              </span>
            </div>
            <h2
              id="seasonal-promo-title"
              className="text-base font-semibold text-foreground"
            >
              {OFFER.headline}
            </h2>
            <p className="text-sm text-muted-foreground">{OFFER.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:shrink-0">
          <Button asChild>
            <a href={OFFER.href}>
              Shop autumn produce
              <ArrowRight aria-hidden="true" />
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss promotion"
            onClick={() => setDismissed(true)}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  )
}
