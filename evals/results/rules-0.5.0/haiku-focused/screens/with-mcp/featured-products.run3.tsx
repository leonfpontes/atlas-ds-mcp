import { ShoppingCart } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Card, CardContent, CardFooter, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

type Product = {
  id: string
  name: string
  category: string
  price: number
  badge?: string
}

const FEATURED_PRODUCTS: Product[] = [
  { id: "p1", name: "Oak Cutting Board", category: "Kitchen", price: 38, badge: "New" },
  { id: "p2", name: "Stoneware Mug, Set of 2", category: "Kitchen", price: 24 },
  { id: "p3", name: "Wool Throw Blanket", category: "Home", price: 96 },
  { id: "p4", name: "Beeswax Candle Trio", category: "Home", price: 32, badge: "Best seller" },
  { id: "p5", name: "Linen Tea Towels", category: "Kitchen", price: 18 },
  { id: "p6", name: "Canvas Field Tote", category: "Bags", price: 54 },
  { id: "p7", name: "Ceramic Planter, Small", category: "Garden", price: 29 },
  { id: "p8", name: "Enamel Camping Kettle", category: "Outdoor", price: 45 },
]

const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)

export default function HomeFeaturedProducts() {
  const handleAddToCart = (product: Product) => {
    toast.success(`${product.name} added to cart`)
  }

  return (
    <section aria-labelledby="featured-heading" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-1">
        <h2 id="featured-heading" className="text-2xl font-semibold text-foreground">
          Featured products
        </h2>
        <p className="text-sm text-muted-foreground">Picked by the Fernhill team this week.</p>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURED_PRODUCTS.map((product) => (
          <li key={product.id}>
            <Card className="group flex h-full flex-col overflow-hidden p-0 transition-colors duration-200 hover:border-primary">
              <div className="relative aspect-[4/3] w-full bg-muted transition-colors duration-200 group-hover:bg-accent">
                <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                  {product.category}
                </div>
                {product.badge ? (
                  <Badge variant="info" className="absolute left-3 top-3">
                    {product.badge}
                  </Badge>
                ) : null}
              </div>

              <CardContent className="flex flex-1 flex-col gap-1 px-4 pt-4">
                <p className="text-xs text-muted-foreground">{product.category}</p>
                <CardTitle className="text-base font-medium text-card-foreground group-hover:text-primary">
                  {product.name}
                </CardTitle>
                <CardDescription className="text-base font-semibold text-foreground">
                  {formatPrice(product.price)}
                </CardDescription>
              </CardContent>

              <CardFooter className="px-4 pb-4 pt-0">
                <Button
                  variant="outline"
                  className="w-full"
                  aria-label={`Add ${product.name} to cart`}
                  onClick={() => handleAddToCart(product)}
                >
                  <ShoppingCart />
                  Add to cart
                </Button>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>

      <Toaster />
    </section>
  )
}
