import { ShoppingCart, Leaf } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardTitle,
} from "@/components/ui/card"

type Product = {
  id: string
  name: string
  category: string
  price: number
  organic: boolean
  gradient: string
}

const FEATURED_PRODUCTS: Product[] = [
  {
    id: "p-001",
    name: "Heirloom Tomatoes",
    category: "Produce",
    price: 4.5,
    organic: true,
    gradient: "from-rose-200 to-orange-100",
  },
  {
    id: "p-002",
    name: "Wildflower Honey",
    category: "Pantry",
    price: 9.25,
    organic: false,
    gradient: "from-amber-200 to-yellow-100",
  },
  {
    id: "p-003",
    name: "Sourdough Loaf",
    category: "Bakery",
    price: 6.0,
    organic: false,
    gradient: "from-orange-200 to-stone-100",
  },
  {
    id: "p-004",
    name: "Cold-Pressed Olive Oil",
    category: "Pantry",
    price: 14.99,
    organic: true,
    gradient: "from-lime-200 to-emerald-100",
  },
  {
    id: "p-005",
    name: "Free-Range Eggs (12)",
    category: "Dairy & Eggs",
    price: 5.75,
    organic: false,
    gradient: "from-stone-200 to-amber-50",
  },
  {
    id: "p-006",
    name: "Wild Blueberries",
    category: "Produce",
    price: 7.4,
    organic: true,
    gradient: "from-indigo-200 to-violet-100",
  },
  {
    id: "p-007",
    name: "Aged Cheddar",
    category: "Dairy & Eggs",
    price: 8.5,
    organic: false,
    gradient: "from-yellow-200 to-orange-50",
  },
  {
    id: "p-008",
    name: "Single-Origin Coffee",
    category: "Beverages",
    price: 16.0,
    organic: true,
    gradient: "from-stone-300 to-stone-100",
  },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function ProductCard({ product }: { product: Product }) {
  const handleAddToCart = () => {
    toast.success(`${product.name} added to cart`)
  }

  return (
    <Card className="group flex h-full flex-col overflow-hidden py-0 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden">
        <div
          className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${product.gradient} transition-transform duration-500 ease-out group-hover:scale-105`}
          role="img"
          aria-label={`${product.name} image placeholder`}
        >
          <span className="text-sm font-medium text-stone-600/70">
            {product.category}
          </span>
        </div>

        {product.organic && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-emerald-700 shadow-sm">
            <Leaf className="size-3" aria-hidden="true" />
            Organic
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/20 to-transparent p-3 transition-transform duration-300 group-hover:translate-y-0">
          <Button
            size="sm"
            className="w-full"
            onClick={handleAddToCart}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Quick add
          </Button>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-1 pt-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {product.category}
        </p>
        <CardTitle className="text-base font-semibold leading-snug">
          {product.name}
        </CardTitle>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3 pb-4">
        <span className="text-lg font-semibold tabular-nums">
          {currency.format(product.price)}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAddToCart}
          aria-label={`Add ${product.name} to cart`}
        >
          <ShoppingCart className="size-4" aria-hidden="true" />
          Add to cart
        </Button>
      </CardFooter>
    </Card>
  )
}

export default function FeaturedProductsGrid() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">
          Fresh from our shelves
        </p>
        <h2 className="text-3xl font-bold tracking-tight">Featured products</h2>
        <p className="text-muted-foreground">
          Hand-picked this week by the Fernhill Market team.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURED_PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
