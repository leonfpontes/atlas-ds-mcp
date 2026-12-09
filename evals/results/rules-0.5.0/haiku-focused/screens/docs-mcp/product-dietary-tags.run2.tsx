import { useState } from "react"
import { Leaf, Minus, Plus, ShoppingCart, Sprout, WheatOff } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const MIN_QUANTITY = 1
const MAX_QUANTITY = 10

const PRODUCT = {
  id: "fm-oat-milk-1l",
  name: "Oat Milk, Barista Edition",
  producer: "Hollow Oak Farm",
  description: "Creamy oat milk that froths well and holds its own in coffee. Made from whole oats.",
  unitLabel: "1 L carton",
  priceCents: 349,
  inStock: true,
  dietaryTags: ["vegan", "gluten-free", "organic"] as const,
}

type DietaryTag = (typeof PRODUCT.dietaryTags)[number]

const TAG_META: Record<DietaryTag, { label: string; icon: typeof Leaf }> = {
  vegan: { label: "Vegan", icon: Leaf },
  "gluten-free": { label: "Gluten free", icon: WheatOff },
  organic: { label: "Organic", icon: Sprout },
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(cents / 100)
}

export default function ProductCard() {
  const [quantity, setQuantity] = useState(MIN_QUANTITY)

  const total = PRODUCT.priceCents * quantity
  const canDecrease = quantity > MIN_QUANTITY
  const canIncrease = quantity < MAX_QUANTITY

  function handleAddToCart() {
    toast.success(
      `${quantity} × ${PRODUCT.name} added to your cart`,
    )
  }

  return (
    <Card className="w-full max-w-sm rounded-xl">
      <div
        aria-hidden="true"
        className="mx-6 flex aspect-[4/3] items-center justify-center rounded-md border border-border bg-muted text-muted-foreground"
      >
        <ShoppingCart className="size-10" />
      </div>

      <CardHeader>
        <p className="text-sm text-muted-foreground">{PRODUCT.producer}</p>
        <CardTitle className="text-lg">{PRODUCT.name}</CardTitle>
        <CardDescription>{PRODUCT.description}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <ul aria-label="Dietary tags" className="flex flex-wrap gap-2">
          {PRODUCT.dietaryTags.map((tag) => {
            const { label, icon: Icon } = TAG_META[tag]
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

        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-2xl font-semibold text-foreground">
              {formatPrice(PRODUCT.priceCents)}
            </span>
            <span className="text-sm text-muted-foreground">{PRODUCT.unitLabel}</span>
          </div>

          <div
            role="group"
            aria-label="Quantity"
            className="flex items-center gap-2"
          >
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Decrease quantity"
              disabled={!canDecrease}
              onClick={() => setQuantity((q) => Math.max(MIN_QUANTITY, q - 1))}
            >
              <Minus />
            </Button>
            <output
              aria-live="polite"
              aria-label={`Quantity ${quantity}`}
              className="min-w-8 text-center text-base font-medium tabular-nums text-foreground"
            >
              {quantity}
            </output>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Increase quantity"
              disabled={!canIncrease}
              onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
            >
              <Plus />
            </Button>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex-col gap-2">
        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={!PRODUCT.inStock}
          onClick={handleAddToCart}
        >
          <ShoppingCart />
          Add {quantity} to cart · {formatPrice(total)}
        </Button>
        {!PRODUCT.inStock && (
          <p className="text-sm text-muted-foreground">
            Out of stock at the moment. Check back later.
          </p>
        )}
      </CardFooter>
    </Card>
  )
}
