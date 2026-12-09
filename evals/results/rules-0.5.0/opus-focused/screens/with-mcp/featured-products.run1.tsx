import { useState } from "react"
import { Apple, Check, Coffee, Croissant, Egg, Milk, ShoppingCart, Wheat, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"

type Product = {
  id: string
  name: string
  unit: string
  price: number
  icon: LucideIcon
  tag?: string
}

const FEATURED_PRODUCTS: Product[] = [
  { id: "p-101", name: "Sourdough country loaf", unit: "800 g", price: 6.5, icon: Croissant, tag: "Baked today" },
  { id: "p-102", name: "Honeycrisp apples", unit: "1 kg bag", price: 4.75, icon: Apple },
  { id: "p-103", name: "Free-range eggs", unit: "Dozen", price: 5.2, icon: Egg, tag: "Local farm" },
  { id: "p-104", name: "Whole organic milk", unit: "1 L", price: 2.9, icon: Milk },
  { id: "p-105", name: "Stone-ground spelt flour", unit: "1.5 kg", price: 7.4, icon: Wheat },
  { id: "p-106", name: "Fernhill house roast coffee", unit: "340 g beans", price: 12.95, icon: Coffee, tag: "New" },
  { id: "p-107", name: "Butter croissants", unit: "Pack of 4", price: 8.0, icon: Croissant },
  { id: "p-108", name: "Pink Lady apples", unit: "6 pack", price: 3.95, icon: Apple },
]

const priceFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function ProductCard({
  product,
  added,
  onAdd,
}: {
  product: Product
  added: boolean
  onAdd: (product: Product) => void
}) {
  const Icon = product.icon
  return (
    <Card className="group w-full gap-0 overflow-hidden py-0 transition-colors duration-200 hover:border-primary focus-within:border-primary">
      <div className="relative aspect-[4/3] overflow-hidden border-b border-border bg-muted">
        <div
          role="img"
          aria-label={`Photo of ${product.name}`}
          className="flex size-full items-center justify-center text-muted-foreground transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        >
          <Icon className="size-16" strokeWidth={1.25} aria-hidden="true" />
        </div>
        {product.tag ? (
          <Badge variant="secondary" className="absolute left-3 top-3">
            {product.tag}
          </Badge>
        ) : null}
      </div>
      <CardContent className="flex flex-1 flex-col gap-1 px-4 pt-4">
        <h3 className="text-base font-medium leading-snug text-card-foreground underline-offset-4 group-hover:underline">
          {product.name}
        </h3>
        <p className="text-sm text-muted-foreground">{product.unit}</p>
        <p className="mt-2 text-lg font-semibold tabular-nums text-card-foreground">
          {priceFormatter.format(product.price)}
        </p>
      </CardContent>
      <CardFooter className="px-4 pb-4 pt-3">
        <Button
          variant="outline"
          className="w-full group-hover:border-primary group-hover:text-primary"
          onClick={() => onAdd(product)}
          aria-label={`Add ${product.name} to cart`}
        >
          {added ? <Check aria-hidden="true" /> : <ShoppingCart aria-hidden="true" />}
          {added ? "Added to cart" : "Add to cart"}
        </Button>
      </CardFooter>
    </Card>
  )
}

export default function FeaturedProducts() {
  const [cart, setCart] = useState<Record<string, number>>({})
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null)

  const itemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0)

  function handleAdd(product: Product) {
    setCart((prev) => ({ ...prev, [product.id]: (prev[product.id] ?? 0) + 1 }))
    setRecentlyAdded(product.id)
    window.setTimeout(() => {
      setRecentlyAdded((current) => (current === product.id ? null : current))
    }, 1500)
    toast.success(`${product.name} added to cart`)
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="featured-heading" className="text-2xl font-semibold tracking-tight">
              Featured at Fernhill Market
            </h2>
            <p className="mt-1 text-muted-foreground">
              Fresh picks from our bakers, growers and roasters this week.
            </p>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
            <ShoppingCart className="size-4" aria-hidden="true" />
            {itemCount === 1 ? "1 item in cart" : `${itemCount} items in cart`}
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {FEATURED_PRODUCTS.map((product) => (
            <li key={product.id} className="flex">
              <ProductCard
                product={product}
                added={recentlyAdded === product.id}
                onAdd={handleAdd}
              />
            </li>
          ))}
        </ul>
      </section>
      <Toaster />
    </main>
  )
}
