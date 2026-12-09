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
import { Toaster } from "@/components/ui/sonner"

const MIN_QTY = 1
const MAX_QTY = 10

const PRODUCT = {
  name: "Oat Barista Milk",
  description: "Fernhill Market house brand · 1 L carton",
  price: 3.49,
  unitLabel: "per 1 L",
  dietaryTags: [
    { key: "vegan", label: "Vegan", icon: Leaf },
    { key: "gluten-free", label: "Gluten free", icon: WheatOff },
    { key: "organic", label: "Organic", icon: Sprout },
  ],
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function ProductCard() {
  const [quantity, setQuantity] = useState(MIN_QTY)

  const decrease = () => setQuantity((q) => Math.max(MIN_QTY, q - 1))
  const increase = () => setQuantity((q) => Math.min(MAX_QTY, q + 1))

  const total = PRODUCT.price * quantity

  const addToCart = () => {
    toast.success(`Added ${quantity} × ${PRODUCT.name} to your cart`)
  }

  return (
    <>
      <main className="flex min-h-screen items-start justify-center bg-background p-6">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-lg">{PRODUCT.name}</CardTitle>
            <CardDescription>{PRODUCT.description}</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <ul className="flex flex-wrap gap-2" aria-label="Dietary tags">
              {PRODUCT.dietaryTags.map((tag) => {
                const Icon = tag.icon
                return (
                  <li key={tag.key}>
                    <Badge variant="outline" className="gap-1">
                      <Icon aria-hidden="true" className="size-3.5" />
                      {tag.label}
                    </Badge>
                  </li>
                )
              })}
            </ul>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold tabular-nums text-foreground">
                {currency.format(PRODUCT.price)}
              </span>
              <span className="text-sm text-muted-foreground">{PRODUCT.unitLabel}</span>
            </div>

            <div className="flex items-center justify-between rounded-md border border-border bg-muted px-3 py-2">
              <span className="text-sm text-muted-foreground">Quantity</span>
              <div role="group" aria-label="Quantity" className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Decrease quantity"
                  onClick={decrease}
                  disabled={quantity <= MIN_QTY}
                >
                  <Minus />
                </Button>
                <span
                  aria-live="polite"
                  className="min-w-6 text-center text-base font-medium tabular-nums text-foreground"
                >
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Increase quantity"
                  onClick={increase}
                  disabled={quantity >= MAX_QTY}
                >
                  <Plus />
                </Button>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex-col items-stretch gap-2">
            <Button type="button" size="lg" onClick={addToCart}>
              <ShoppingCart />
              Add {quantity} to cart · {currency.format(total)}
            </Button>
          </CardFooter>
        </Card>
      </main>
      <Toaster />
    </>
  )
}
