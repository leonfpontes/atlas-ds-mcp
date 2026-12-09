import { useState } from "react"
import { Leaf, Minus, Plus, ShoppingBag, Sprout, WheatOff, type LucideIcon } from "lucide-react"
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

type DietaryTag = "vegan" | "gluten-free" | "organic"

type Product = {
  id: string
  name: string
  description: string
  unit: string
  priceInPence: number
  inStock: boolean
  tags: DietaryTag[]
}

const TAG_META: Record<DietaryTag, { label: string; icon: LucideIcon }> = {
  vegan: { label: "Vegan", icon: Leaf },
  "gluten-free": { label: "Gluten free", icon: WheatOff },
  organic: { label: "Organic", icon: Sprout },
}

const MIN_QUANTITY = 1
const MAX_QUANTITY = 10

const PRODUCT: Product = {
  id: "oat-milk-1l",
  name: "Oat milk, barista edition",
  description: "Creamy oat drink that froths well for coffee. Made with whole oats and sunflower oil.",
  unit: "1 L carton",
  priceInPence: 189,
  inStock: true,
  tags: ["vegan", "gluten-free", "organic"],
}

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
})

export default function ProductCardScreen() {
  const [quantity, setQuantity] = useState(MIN_QUANTITY)

  const total = PRODUCT.priceInPence * quantity
  const canDecrease = quantity > MIN_QUANTITY
  const canIncrease = quantity < MAX_QUANTITY

  const handleAddToCart = () => {
    toast.success(
      `Added ${quantity} × ${PRODUCT.name} to your cart`
    )
  }

  return (
    <main className="flex min-h-screen items-start justify-center bg-background p-6 text-foreground">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardDescription>Fernhill Market</CardDescription>
          <CardTitle className="text-lg">{PRODUCT.name}</CardTitle>
          <CardDescription>{PRODUCT.unit}</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">{PRODUCT.description}</p>

          <ul aria-label="Dietary tags" className="flex flex-wrap gap-2">
            {PRODUCT.tags.map((tag) => {
              const { label, icon: Icon } = TAG_META[tag]
              return (
                <li key={tag}>
                  <Badge variant="outline">
                    <Icon aria-hidden="true" className="size-3.5" />
                    {label}
                  </Badge>
                </li>
              )
            })}
          </ul>

          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-foreground">
              {currency.format(PRODUCT.priceInPence / 100)}
            </span>
            <span className="text-sm text-muted-foreground">
              {PRODUCT.inStock ? "In stock" : "Out of stock"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span id="quantity-label" className="text-sm font-medium text-foreground">
              Quantity
            </span>
            <div
              role="group"
              aria-labelledby="quantity-label"
              className="flex items-center gap-2"
            >
              <Button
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
                aria-label="Quantity"
                className="min-w-10 text-center text-base font-medium tabular-nums"
              >
                {quantity}
              </output>
              <Button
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

        <CardFooter className="flex-col gap-3">
          <Button
            className="w-full"
            onClick={handleAddToCart}
            disabled={!PRODUCT.inStock}
          >
            <ShoppingBag />
            Add {quantity} to cart · {currency.format(total / 100)}
          </Button>
        </CardFooter>
      </Card>
      <Toaster />
    </main>
  )
}
