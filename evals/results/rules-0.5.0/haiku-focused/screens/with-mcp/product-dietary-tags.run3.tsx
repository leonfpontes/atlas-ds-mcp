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
  name: "Rolled Oats",
  description: "Whole-grain oats, stone milled in small batches. 1 kg bag.",
  price: 4.5,
  currency: "USD",
  dietaryTags: [
    { label: "Vegan", icon: Leaf },
    { label: "Gluten free", icon: WheatOff },
    { label: "Organic", icon: Sprout },
  ],
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: PRODUCT.currency,
})

export default function ProductCard() {
  const [quantity, setQuantity] = useState(MIN_QUANTITY)

  const total = PRODUCT.price * quantity

  function decrease() {
    setQuantity((q) => Math.max(MIN_QUANTITY, q - 1))
  }

  function increase() {
    setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))
  }

  function addToCart() {
    toast.success(`${quantity} × ${PRODUCT.name} added to cart`)
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{PRODUCT.name}</CardTitle>
        <CardDescription>{PRODUCT.description}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <ul aria-label="Dietary tags" className="flex flex-wrap gap-2">
          {PRODUCT.dietaryTags.map(({ label, icon: Icon }) => (
            <li key={label}>
              <Badge variant="outline">
                <Icon aria-hidden="true" />
                {label}
              </Badge>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between gap-4">
          <p className="text-lg font-semibold tabular-nums">
            {currencyFormatter.format(PRODUCT.price)}
          </p>

          <div role="group" aria-label="Quantity" className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Decrease quantity"
              onClick={decrease}
              disabled={quantity <= MIN_QUANTITY}
            >
              <Minus />
            </Button>
            <span
              aria-live="polite"
              className="w-8 text-center text-sm font-medium tabular-nums"
            >
              {quantity}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label="Increase quantity"
              onClick={increase}
              disabled={quantity >= MAX_QUANTITY}
            >
              <Plus />
            </Button>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-2">
        <Button onClick={addToCart}>
          <ShoppingCart />
          Add {quantity} to cart · {currencyFormatter.format(total)}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Up to {MAX_QUANTITY} per order
        </p>
      </CardFooter>
    </Card>
  )
}
