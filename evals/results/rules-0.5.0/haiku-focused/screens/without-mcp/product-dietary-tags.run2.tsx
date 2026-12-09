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

type DietaryTag = "vegan" | "gluten-free" | "organic"

const TAG_META: Record<DietaryTag, { label: string; icon: typeof Leaf }> = {
  vegan: { label: "Vegan", icon: Leaf },
  "gluten-free": { label: "Gluten free", icon: WheatOff },
  organic: { label: "Organic", icon: Sprout },
}

const PRODUCT = {
  id: "fh-honeycrisp-apples-1lb",
  name: "Honeycrisp Apples",
  producer: "Hollow Creek Orchard",
  description:
    "Crisp, sweet, and juicy apples grown without synthetic pesticides. Picked at peak ripeness and sold by the pound.",
  unitLabel: "per 1 lb bag",
  priceCents: 499,
  stock: 24,
  maxPerOrder: 10,
  tags: ["vegan", "gluten-free", "organic"] as DietaryTag[],
}

const MIN_QTY = 1
const LOW_STOCK_THRESHOLD = 5

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const formatPrice = (cents: number) => currencyFormatter.format(cents / 100)

export default function ProductCard() {
  const [quantity, setQuantity] = useState(MIN_QTY)

  const maxQuantity = Math.min(PRODUCT.stock, PRODUCT.maxPerOrder)
  const isLowStock = PRODUCT.stock <= LOW_STOCK_THRESHOLD
  const lineTotal = formatPrice(PRODUCT.priceCents * quantity)

  const decrement = () => setQuantity((q) => Math.max(MIN_QTY, q - 1))
  const increment = () => setQuantity((q) => Math.min(maxQuantity, q + 1))

  const handleAddToCart = () => {
    toast.success(`Added ${quantity} × ${PRODUCT.name} to your cart`, {
      description: `Subtotal: ${lineTotal}`,
    })
    setQuantity(MIN_QTY)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-6">
      <Card className="w-full max-w-sm overflow-hidden">
        <div className="flex h-44 items-center justify-center bg-gradient-to-br from-emerald-100 to-lime-200">
          <Sprout className="size-16 text-emerald-700/70" aria-hidden="true" />
        </div>

        <CardHeader className="gap-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Fernhill Market
          </p>
          <CardTitle className="text-xl">{PRODUCT.name}</CardTitle>
          <CardDescription>{PRODUCT.producer}</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <ul className="flex flex-wrap gap-2" aria-label="Dietary tags">
            {PRODUCT.tags.map((tag) => {
              const { label, icon: Icon } = TAG_META[tag]
              return (
                <li key={tag}>
                  <Badge variant="secondary" className="gap-1">
                    <Icon className="size-3" aria-hidden="true" />
                    {label}
                  </Badge>
                </li>
              )
            })}
          </ul>

          <p className="text-sm text-muted-foreground">{PRODUCT.description}</p>

          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-semibold">
                {formatPrice(PRODUCT.priceCents)}
              </span>{" "}
              <span className="text-sm text-muted-foreground">
                {PRODUCT.unitLabel}
              </span>
            </div>
            {isLowStock && (
              <span className="text-xs font-medium text-amber-600">
                Only {PRODUCT.stock} left
              </span>
            )}
          </div>

          <div className="flex items-center justify-between rounded-md border p-2">
            <span className="text-sm font-medium">Quantity</span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={decrement}
                disabled={quantity <= MIN_QTY}
                aria-label="Decrease quantity"
              >
                <Minus className="size-4" />
              </Button>
              <span
                className="w-8 text-center text-base font-semibold tabular-nums"
                aria-live="polite"
              >
                {quantity}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={increment}
                disabled={quantity >= maxQuantity}
                aria-label="Increase quantity"
              >
                <Plus className="size-4" />
              </Button>
            </div>
          </div>
        </CardContent>

        <CardFooter>
          <Button className="w-full gap-2" onClick={handleAddToCart}>
            <ShoppingCart className="size-4" aria-hidden="true" />
            Add to cart · {lineTotal}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
