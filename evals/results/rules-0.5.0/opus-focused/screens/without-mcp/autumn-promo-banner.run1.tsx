import { useState } from "react";
import { ArrowRight, Copy, Leaf, X } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

const PROMOTION = {
  eyebrow: "This week only",
  discount: "20% off",
  title: "autumn produce",
  description:
    "Crisp apples, sweet squash and earthy roots, picked this week by our partner farms.",
  validity: "Mon 13 – Sun 19 October",
  code: "AUTUMN20",
  shopHref: "/shop/offers/autumn-produce",
  highlights: ["Honeycrisp apples", "Butternut squash", "Bosc pears", "Heirloom pumpkins"],
};

export default function SeasonalPromoBanner() {
  const [dismissed, setDismissed] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(PROMOTION.code);
      toast.success(`Code ${PROMOTION.code} copied`, {
        description: "Paste it at checkout. The 20% discount is applied automatically too.",
      });
    } catch {
      toast.error("Couldn't copy the code", {
        description: `Enter ${PROMOTION.code} manually at checkout.`,
      });
    }
  };

  const handleShop = () => {
    toast("Opening the autumn produce offer…", {
      description: `20% off applies to every item. Valid ${PROMOTION.validity}.`,
    });
  };

  if (dismissed) {
    return <Toaster />;
  }

  return (
    <>
      <section
        aria-labelledby="autumn-promo-heading"
        className="relative w-full overflow-hidden border-b bg-primary text-primary-foreground"
      >
        {/* Decorative leaves */}
        <Leaf
          aria-hidden="true"
          className="pointer-events-none absolute -left-6 -top-6 size-32 rotate-[-25deg] opacity-10"
        />
        <Leaf
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 right-24 size-40 rotate-[35deg] opacity-10"
        />

        <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 pr-12 sm:px-6 sm:pr-14 md:flex-row md:items-center md:justify-between md:py-8 lg:px-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Leaf aria-hidden="true" className="size-3.5" />
                {PROMOTION.eyebrow}
              </Badge>
              <span className="text-sm opacity-80">{PROMOTION.validity}</span>
            </div>

            <h2
              id="autumn-promo-heading"
              className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
            >
              <span className="font-bold">{PROMOTION.discount}</span> {PROMOTION.title}
            </h2>

            <p className="text-sm opacity-90 sm:text-base text-pretty">{PROMOTION.description}</p>

            <ul className="flex flex-wrap gap-2" aria-label="Featured produce">
              {PROMOTION.highlights.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-primary-foreground/30 px-3 py-1 text-xs font-medium"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center md:flex-col md:items-stretch">
            <Button asChild size="lg" variant="secondary" className="gap-2">
              <a href={PROMOTION.shopHref} onClick={handleShop}>
                Shop the offer
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleCopyCode}
              className="gap-2 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Copy aria-hidden="true" className="size-3.5" />
              Code: <span className="font-mono font-semibold tracking-wider">{PROMOTION.code}</span>
            </Button>
          </div>
        </div>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label="Dismiss autumn promotion"
          onClick={() => setDismissed(true)}
          className="absolute right-2 top-2 size-8 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
        >
          <X aria-hidden="true" className="size-4" />
        </Button>
      </section>
      <Toaster />
    </>
  );
}
