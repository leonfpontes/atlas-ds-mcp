import { useState } from "react"
import { ArrowRight, Leaf, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const PROMOTION = {
  label: "This week only",
  headline: "20% off autumn produce",
  description:
    "Squash, apples, pears, root vegetables and fresh greens from local growers. The offer applies to all autumn produce in store and online until Sunday.",
  ctaLabel: "Shop autumn produce",
  ctaHref: "/offers/autumn-produce",
  endsLabel: "Ends Sunday, 23:59",
}

export default function Page() {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) {
    return null
  }

  return (
    <section
      role="region"
      aria-label="Seasonal promotion"
      className="w-full border-b border-border bg-muted text-foreground"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
        <div className="flex flex-1 items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-success"
          >
            <Leaf className="size-5" />
          </span>

          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{PROMOTION.label}</Badge>
              <span className="text-sm text-muted-foreground">
                {PROMOTION.endsLabel}
              </span>
            </div>
            <h2 className="text-base font-semibold leading-tight sm:text-lg">
              {PROMOTION.headline}
            </h2>
            <p className="text-sm text-muted-foreground">
              {PROMOTION.description}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:ml-auto">
          <Button asChild size="lg">
            <a href={PROMOTION.ctaHref}>
              {PROMOTION.ctaLabel}
              <ArrowRight />
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss promotion"
            onClick={() => setIsVisible(false)}
          >
            <X />
          </Button>
        </div>
      </div>
    </section>
  )
}
