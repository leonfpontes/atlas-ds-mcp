import { useState } from "react"
import { Leaf, Minus, Plus, ShoppingBasket, Sprout, WheatOff } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"

type DietaryTag = "vegan" | "gluten-free" | "organic"

const DIETARY_TAGS: Record<DietaryTag, { label: string; icon: LucideIcon }> = {
  vegan: { label: "Vegan", icon: Leaf },
  "gluten-free": { label: "Gluten free", icon: WheatOff },
  organic: { label: "Organic", icon: Sprout },
}

const PRODUCT = {
  id: "fm-granola-0412",
  name: "Toasted Oat & Maple Granola",
  producer: "Fernhill Bakehouse",
  size: "400 g bag",
  description: "Slow-baked oats with maple syrup, pumpkin seeds and dried sour cherries.",
  priceCents: 749,
  unitPrice: "$1.87 / 100 g",
  tags: ["vegan", "gluten-free", "organic"] as DietaryTag[],
  maxQuantity: 12,
}

const MIN_QUANTITY = 1

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)
}

export default function ProductCardScreen() {
  const [quantity, setQuantity] = useState(MIN_QUANTITY)

  const atMin = quantity <= MIN_QUANTITY
  const atMax = quantity >= PRODUCT.maxQuantity

  function decrease() {
    setQuantity((q) => Math.max(MIN_QUANTITY, q - 1))
  }

  function increase() {
    setQuantity((q) => Math.min(PRODUCT.maxQuantity, q + 1))
  }

  function addToCart() {
    toast.success(`Added ${quantity} × ${PRODUCT.name} to your cart`)
  }

  return (
    <main className="flex min-h-screen items-start justify-center bg-background p-6 text-foreground">
      <Card className="w-full max-w-sm overflow-hidden">
        <div
          className="flex aspect-[4/3] items-center justify-center bg-muted text-muted-foreground"
          role="img"
          aria-label={`Photo of ${PRODUCT.name}`}
        >
          <ShoppingBasket className="size-16" aria-hidden="true" />
        </div>

        <CardHeader>
          <p className="text-sm text-muted-foreground">
            {PRODUCT.producer} · {PRODUCT.size}
          </p>
          <CardTitle className="text-lg">{PRODUCT.name}</CardTitle>
          <CardDescription>{PRODUCT.description}</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <ul className="flex flex-wrap gap-2" aria-label="Dietary information">
            {PRODUCT.tags.map((tag) => {
              const { label, icon: Icon } = DIETARY_TAGS[tag]
              return (
                <li key={tag}>
                  <Badge variant="outline">
                    <Icon aria-hidden="true" />
                    {label}
                  </Badge>
                </li>
              )
            })}
          </ul>

          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-semibold">{formatPrice(PRODUCT.priceCents)}</span>
            <span className="text-sm text-muted-foreground">{PRODUCT.unitPrice}</span>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <div className="flex w-full items-center justify-between">
            <span id="quantity-label" className="text-sm font-medium">
              Quantity
            </span>
            <div className="flex items-center gap-2" role="group" aria-labelledby="quantity-label">
              <Button
                variant="outline"
                size="icon"
                aria-label="Decrease quantity"
                onClick={decrease}
                disabled={atMin}
              >
                <Minus />
              </Button>
              <output aria-live="polite" className="w-8 text-center text-base font-medium tabular-nums">
                {quantity}
              </output>
              <Button
                variant="outline"
                size="icon"
                aria-label="Increase quantity"
                onClick={increase}
                disabled={atMax}
              >
                <Plus />
              </Button>
            </div>
          </div>
          {atMax && (
            <p className="w-full text-sm text-muted-foreground">
              Limit of {PRODUCT.maxQuantity} per order.
            </p>
          )}
          <Button className="w-full" size="lg" onClick={addToCart}>
            <ShoppingBasket aria-hidden="true" />
            Add to cart · {formatPrice(PRODUCT.priceCents * quantity)}
          </Button>
        </CardFooter>
      </Card>
      <Toaster />
    </main>
  )
}
