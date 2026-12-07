import { useState } from "react"
import { ArrowRight, Leaf, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const PROMO = {
  label: "Seasonal offer",
  headline: "20% off autumn produce this week",
  description:
    "Apples, pears, squash and root vegetables from local growers, across every Fernhill Market store.",
  cta: "Shop autumn produce",
  href: "/offers/autumn-produce",
}

export default function Page() {
  const [visible, setVisible] = useState(true)

  return (
    <div className="min-h-screen bg-background text-foreground">
      {visible && (
        <section
          aria-label="Promotion"
          className="border-b border-border bg-muted"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-start gap-3 sm:items-center">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-card text-success sm:mt-0"
              >
                <Leaf className="size-5" />
              </span>

              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                <Badge variant="secondary" className="w-fit rounded-md">
                  {PROMO.label}
                </Badge>
                <p className="text-base font-semibold text-foreground">
                  {PROMO.headline}
                </p>
                <p className="text-sm text-muted-foreground">
                  {PROMO.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:shrink-0">
              <Button asChild>
                <a href={PROMO.href}>
                  {PROMO.cta}
                  <ArrowRight />
                </a>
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
      )}

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-semibold text-foreground">
          Fernhill Market
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Fresh groceries from local growers, delivered and in store.
        </p>
      </main>
    </div>
  )
}
