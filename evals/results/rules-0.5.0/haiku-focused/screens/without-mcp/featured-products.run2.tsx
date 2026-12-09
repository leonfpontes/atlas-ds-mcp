import { Leaf, Package, ShoppingCart, Sprout, Wheat } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type Product = {
  id: string
  name: string
  category: string
  priceCents: number
  icon: React.ComponentType<{ className?: string }>
  imageClassName: string
}

const FEATURED_PRODUCTS: Product[] = [
  {
    id: "p-001",
    name: "Heirloom Tomatoes",
    category: "Produce",
    priceCents: 449,
    icon: Sprout,
    imageClassName: "bg-gradient-to-br from-emerald-100 to-emerald-200",
  },
  {
    id: "p-002",
    name: "Stoneground Sourdough",
    category: "Bakery",
    priceCents: 695,
    icon: Wheat,
    imageClassName: "bg-gradient-to-br from-amber-100 to-amber-200",
  },
  {
    id: "p-003",
    name: "Wild Forest Honey",
    category: "Pantry",
    priceCents: 1250,
    icon: Package,
    imageClassName: "bg-gradient-to-br from-yellow-100 to-orange-200",
  },
  {
    id: "p-004",
    name: "Organic Mint Bundle",
    category: "Herbs",
    priceCents: 299,
    icon: Leaf,
    imageClassName: "bg-gradient-to-br from-teal-100 to-green-200",
  },
]

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function FeaturedProducts() {
  const handleAddToCart = (product: Product) => {
    toast.success(`${product.name} added to your cart`)
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2">
        <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Fresh this week
        </p>
        <h2 className="text-3xl font-semibold tracking-tight">
          Featured products
        </h2>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURED_PRODUCTS.map((product) => {
          const Icon = product.icon

          return (
            <Card
              key={product.id}
              className="group flex flex-col overflow-hidden py-0 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg"
            >
              <div
                className={`relative flex aspect-square items-center justify-center overflow-hidden ${product.imageClassName}`}
              >
                <Icon className="size-20 text-foreground/70 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:rotate-3" />
                <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/5" />
              </div>

              <CardHeader className="pt-4">
                <CardDescription className="text-xs font-medium uppercase tracking-wide">
                  {product.category}
                </CardDescription>
                <CardTitle className="text-lg transition-colors group-hover:text-primary">
                  {product.name}
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1">
                <p className="text-xl font-semibold tabular-nums">
                  {currencyFormatter.format(product.priceCents / 100)}
                </p>
              </CardContent>

              <CardFooter className="pb-6">
                <Button
                  className="w-full gap-2"
                  onClick={() => handleAddToCart(product)}
                >
                  <ShoppingCart className="size-4" />
                  Add to cart
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
