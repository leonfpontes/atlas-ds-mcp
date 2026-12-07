import { useState } from "react"
import { Leaf, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const PROMO = {
  store: "Fernhill Market",
  badge: "Autumn harvest",
  discount: "20% off",
  headline: "20% off autumn produce this week",
  description:
    "Apples, pears, squash, root vegetables and fresh greens from local growers. Offer ends Sunday.",
  ctaLabel: "Shop autumn produce",
  ctaHref: "/offers/autumn-produce",
}

export default function AutumnPromoBanner() {
  const [visible, setVisible] = useState(true)

  if (!visible) return null

  return (
    <section
      aria-labelledby="autumn-promo-title"
      className="w-full border-b border-border bg-muted text-foreground"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-4">
          <div
            aria-hidden="true"
            className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-md bg-card text-primary"
          >
            <Leaf className="size-5" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">{PROMO.badge}</Badge>
              <span className="text-sm text-muted-foreground">{PROMO.store}</span>
            </div>
            <h2
              id="autumn-promo-title"
              className="text-base font-semibold text-foreground sm:text-lg"
            >
              {PROMO.headline}
            </h2>
            <p className="text-sm text-muted-foreground">{PROMO.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:shrink-0">
          <Button asChild size="lg">
            <a href={PROMO.ctaHref}>{PROMO.ctaLabel}</a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss promotion"
            onClick={() => setVisible(false)}
          >
            <X />
          </Button>
        </div>
      </div>
    </section>
  )
}
