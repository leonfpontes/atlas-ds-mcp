import { useState } from "react"
import { Leaf, Minus, Plus, ShoppingCart, Sprout, WheatOff } from "lucide-react"
import { toast, Toaster } from "sonner"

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
const MAX_QUANTITY = 99

const PRODUCT = {
  name: "Cold-Pressed Carrot & Ginger Juice",
  producer: "Fernhill Farm, Hampshire",
  description: "Pressed the morning of delivery. 750 ml glass bottle, no added sugar.",
  price: 4.5,
  unitLabel: "750 ml",
  stockNote: "In stock, ships within 24 hours",
  dietary: [
    { key: "vegan", label: "Vegan", icon: Leaf },
    { key: "gluten-free", label: "Gluten free", icon: WheatOff },
    { key: "organic", label: "Organic", icon: Sprout },
  ],
} as const

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
})

export default function ProductCard() {
  const [quantity, setQuantity] = useState(MIN_QUANTITY)

  const total = PRODUCT.price * quantity
  const atMin = quantity <= MIN_QUANTITY
  const atMax = quantity >= MAX_QUANTITY

  const decrement = () => setQuantity((q) => Math.max(MIN_QUANTITY, q - 1))
  const increment = () => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))

  const addToCart = () => {
    toast.success(
      `${quantity} × ${PRODUCT.name} added to your cart`
    )
  }

  return (
    <>
      <Card className="w-full max-w-sm bg-card text-card-foreground border-border">
        <CardHeader>
          <div className="flex flex-wrap gap-2">
            {PRODUCT.dietary.map((tag) => {
              const Icon = tag.icon
              return (
                <Badge key={tag.key} variant="secondary">
                  <Icon aria-hidden="true" />
                  {tag.label}
                </Badge>
              )
            })}
          </div>
          <CardTitle className="text-lg font-semibold text-foreground">
            {PRODUCT.name}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {PRODUCT.producer}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">{PRODUCT.description}</p>

          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-semibold tabular-nums text-foreground">
              {currency.format(PRODUCT.price)}
            </p>
            <p className="text-sm text-muted-foreground">{PRODUCT.unitLabel}</p>
          </div>

          <div className="flex flex-col gap-2">
            <span
              id="quantity-label"
              className="text-sm font-medium text-foreground"
            >
              Quantity
            </span>
            <div
              role="group"
              aria-labelledby="quantity-label"
              className="flex items-center gap-3"
            >
              <Button
                variant="outline"
                size="icon"
                aria-label="Decrease quantity"
                onClick={decrement}
                disabled={atMin}
              >
                <Minus aria-hidden="true" />
              </Button>
              <output
                aria-live="polite"
                className="min-w-10 text-center text-base font-medium tabular-nums text-foreground"
              >
                {quantity}
              </output>
              <Button
                variant="outline"
                size="icon"
                aria-label="Increase quantity"
                onClick={increment}
                disabled={atMax}
              >
                <Plus aria-hidden="true" />
              </Button>
            </div>
            {atMax ? (
              <p className="text-sm text-muted-foreground">
                Maximum of {MAX_QUANTITY} per order.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">{PRODUCT.stockNote}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col items-stretch gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Line total</span>
            <span className="font-medium tabular-nums text-foreground">
              {currency.format(total)}
            </span>
          </div>
          <Button size="lg" onClick={addToCart} className="w-full">
            <ShoppingCart aria-hidden="true" />
            Add {quantity} to cart
          </Button>
        </CardFooter>
      </Card>
      <Toaster />
    </>
  )
}
