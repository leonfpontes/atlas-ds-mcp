import { useState } from "react"
import { ShoppingCart } from "lucide-react"
import { toast } from "sonner"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

type FeaturedProduct = {
  id: string
  name: string
  description: string
  priceCents: number
  imageUrl: string
  badge?: string
}

const FEATURED_PRODUCTS: FeaturedProduct[] = [
  {
    id: "p-1001",
    name: "Oak Cutting Board",
    description: "Solid white oak, end-grain top, oiled finish.",
    priceCents: 4900,
    imageUrl: "https://picsum.photos/seed/fernhill-oak-board/800/600",
    badge: "New",
  },
  {
    id: "p-1002",
    name: "Stoneware Mug Set",
    description: "Set of two hand-glazed mugs in matte sage.",
    priceCents: 2800,
    imageUrl: "https://picsum.photos/seed/fernhill-mug-set/800/600",
  },
  {
    id: "p-1003",
    name: "Linen Tea Towel Pair",
    description: "Stonewashed linen, 50 × 70 cm, pre-washed.",
    priceCents: 1600,
    imageUrl: "https://picsum.photos/seed/fernhill-tea-towels/800/600",
  },
  {
    id: "p-1004",
    name: "Beeswax Candle",
    description: "Hand-poured, 40-hour burn, cotton wick.",
    priceCents: 1800,
    imageUrl: "https://picsum.photos/seed/fernhill-candle/800/600",
    badge: "Best seller",
  },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function Page() {
  const [addingId, setAddingId] = useState<string | null>(null)

  function handleAddToCart(product: FeaturedProduct) {
    setAddingId(product.id)
    toast.success(`${product.name} added to your cart`)
    setAddingId(null)
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          Featured products
        </h2>
        <p className="text-sm text-muted-foreground">
          Made by independent makers and picked by the Fernhill team.
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURED_PRODUCTS.map((product) => (
          <li key={product.id}>
            <Card className="group h-full gap-0 overflow-hidden p-0 transition-colors duration-200 hover:border-primary">
              <div className="relative aspect-[4/3] overflow-hidden border-b border-border bg-muted">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  loading="lazy"
                  className="size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                />
                {product.badge && (
                  <Badge
                    variant="secondary"
                    className="absolute left-3 top-3"
                  >
                    {product.badge}
                  </Badge>
                )}
              </div>

              <CardHeader className="gap-1 px-4 pt-4">
                <CardTitle className="text-base font-semibold text-card-foreground">
                  {product.name}
                </CardTitle>
                <CardDescription className="line-clamp-2 text-sm text-muted-foreground">
                  {product.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="px-4 pb-0 pt-2">
                <p className="text-lg font-semibold tabular-nums text-card-foreground">
                  {currency.format(product.priceCents / 100)}
                </p>
              </CardContent>

              <CardFooter className="mt-auto px-4 pb-4 pt-4">
                <Button
                  variant="outline"
                  className="w-full transition-colors duration-200 group-hover:border-primary group-hover:text-primary"
                  aria-label={`Add ${product.name} to cart`}
                  disabled={addingId === product.id}
                  onClick={() => handleAddToCart(product)}
                >
                  <ShoppingCart className="size-4" aria-hidden="true" />
                  Add to cart
                </Button>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}
