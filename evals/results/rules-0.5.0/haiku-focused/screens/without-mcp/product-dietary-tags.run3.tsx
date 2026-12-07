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

const PRODUCT = {
  id: "fm-oat-milk-1l",
  brand: "Fernhill Market",
  name: "Oat Milk, Barista Edition",
  description: "Creamy oat milk that froths well and pairs with espresso. Made in small batches.",
  unitPrice: 3.49,
  currency: "USD",
  size: "1 L",
  dietary: [
    { key: "vegan", label: "Vegan", icon: Leaf },
    { key: "gluten-free", label: "Gluten free", icon: WheatOff },
    { key: "organic", label: "Organic", icon: Sprout },
  ],
} as const

const MIN_QTY = 1
const MAX_QTY = 10

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: PRODUCT.currency,
})

export default function ProductCard() {
  const [quantity, setQuantity] = useState<number>(MIN_QTY)

  const total = PRODUCT.unitPrice * quantity
  const canDecrement = quantity > MIN_QTY
  const canIncrement = quantity < MAX_QTY

  const decrement = () => {
    setQuantity((q) => Math.max(MIN_QTY, q - 1))
  }

  const increment = () => {
    setQuantity((q) => Math.min(MAX_QTY, q + 1))
  }

  const addToCart = () => {
    toast.success(`Added ${quantity} × ${PRODUCT.name} to your cart`, {
      description: `Subtotal: ${currencyFormatter.format(total)}`,
    })
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="gap-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {PRODUCT.brand}
        </p>
        <CardTitle className="text-lg">{PRODUCT.name}</CardTitle>
        <CardDescription>{PRODUCT.description}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <ul className="flex flex-wrap gap-2" aria-label="Dietary tags">
          {PRODUCT.dietary.map(({ key, label, icon: Icon }) => (
            <li key={key}>
              <Badge variant="secondary" className="gap-1">
                <Icon className="size-3" aria-hidden="true" />
                {label}
              </Badge>
            </li>
          ))}
        </ul>

        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">{PRODUCT.size}</span>
          <span className="text-xl font-semibold">
            {currencyFormatter.format(PRODUCT.unitPrice)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Quantity</span>
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label="Quantity stepper"
          >
            <Button
              variant="outline"
              size="icon"
              onClick={decrement}
              disabled={!canDecrement}
              aria-label="Decrease quantity"
            >
              <Minus className="size-4" aria-hidden="true" />
            </Button>
            <output
              className="w-8 text-center text-sm font-medium tabular-nums"
              aria-live="polite"
              aria-label="Current quantity"
            >
              {quantity}
            </output>
            <Button
              variant="outline"
              size="icon"
              onClick={increment}
              disabled={!canIncrement}
              aria-label="Increase quantity"
            >
              <Plus className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">Total</span>
          <span className="font-semibold tabular-nums">
            {currencyFormatter.format(total)}
          </span>
        </div>
        <Button onClick={addToCart} className="gap-2">
          <ShoppingCart className="size-4" aria-hidden="true" />
          Add to cart
        </Button>
      </CardFooter>
    </Card>
  )
}
