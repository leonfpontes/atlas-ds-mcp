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

const MIN_QTY = 1
const MAX_QTY = 10

const PRODUCT = {
  store: "Fernhill Market",
  name: "Organic Rolled Oats",
  description: "Whole grain rolled oats, milled in small batches.",
  size: "750 g",
  unitPrice: 4.5,
  dietaryTags: [
    { id: "vegan", label: "Vegan", icon: Leaf },
    { id: "gluten-free", label: "Gluten free", icon: WheatOff },
    { id: "organic", label: "Organic", icon: Sprout },
  ],
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function ProductCardScreen() {
  const [quantity, setQuantity] = useState(MIN_QTY)

  const subtotal = PRODUCT.unitPrice * quantity

  const decrease = () => setQuantity((q) => Math.max(MIN_QTY, q - 1))
  const increase = () => setQuantity((q) => Math.min(MAX_QTY, q + 1))

  const addToCart = () => {
    toast.success(`${quantity} × ${PRODUCT.name} added to cart`)
  }

  return (
    <main className="flex min-h-screen items-start justify-center bg-background p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardDescription>{PRODUCT.store}</CardDescription>
          <CardTitle>{PRODUCT.name}</CardTitle>
          <CardDescription>
            {PRODUCT.size} · {currency.format(PRODUCT.unitPrice)} each
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">{PRODUCT.description}</p>

          <ul aria-label="Dietary tags" className="flex flex-wrap gap-2">
            {PRODUCT.dietaryTags.map((tag) => {
              const Icon = tag.icon
              return (
                <li key={tag.id}>
                  <Badge variant="secondary" className="gap-1">
                    <Icon aria-hidden="true" className="size-3.5" />
                    {tag.label}
                  </Badge>
                </li>
              )
            })}
          </ul>
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <div className="flex w-full items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">Quantity</span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Decrease quantity"
                onClick={decrease}
                disabled={quantity <= MIN_QTY}
              >
                <Minus aria-hidden="true" />
              </Button>
              <output
                aria-live="polite"
                aria-label="Quantity"
                className="w-8 text-center text-sm font-medium tabular-nums text-foreground"
              >
                {quantity}
              </output>
              <Button
                variant="outline"
                size="icon"
                aria-label="Increase quantity"
                onClick={increase}
                disabled={quantity >= MAX_QTY}
              >
                <Plus aria-hidden="true" />
              </Button>
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={addToCart}>
            <ShoppingCart aria-hidden="true" />
            Add {quantity} to cart · {currency.format(subtotal)}
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
