import { ShoppingCart } from "lucide-react"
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

type Product = {
  id: string
  name: string
  description: string
  price: number
  image: string
  alt: string
  status?: { label: string; variant: "info" | "warning" }
}

const PRODUCTS: Product[] = [
  {
    id: "p-1001",
    name: "Stoneware Pour-Over Set",
    description: "Hand-glazed dripper and carafe, 600 ml.",
    price: 48,
    image: "https://picsum.photos/seed/fernhill-pourover/800/600",
    alt: "Stoneware pour-over dripper and carafe on a wooden table",
    status: { label: "New", variant: "info" },
  },
  {
    id: "p-1002",
    name: "Linen Kitchen Towel Pair",
    description: "Stonewashed linen, 50 × 70 cm, machine washable.",
    price: 24,
    image: "https://picsum.photos/seed/fernhill-towels/800/600",
    alt: "Folded linen kitchen towels in natural and grey",
  },
  {
    id: "p-1003",
    name: "Beeswax Taper Candles",
    description: "Set of six, slow-burning, unscented.",
    price: 18,
    image: "https://picsum.photos/seed/fernhill-candles/800/600",
    alt: "Set of six beeswax taper candles in a ceramic holder",
    status: { label: "Low stock", variant: "warning" },
  },
  {
    id: "p-1004",
    name: "Oak Serving Board",
    description: "Solid European oak with a juice groove.",
    price: 65,
    image: "https://picsum.photos/seed/fernhill-board/800/600",
    alt: "Oak serving board with cheese and fruit",
  },
  {
    id: "p-1005",
    name: "Wild Fern Tea Blend",
    description: "Loose-leaf green tea with fern and mint, 100 g.",
    price: 14,
    image: "https://picsum.photos/seed/fernhill-tea/800/600",
    alt: "Tin of loose-leaf tea beside a fern frond",
  },
  {
    id: "p-1006",
    name: "Canvas Market Tote",
    description: "Heavyweight cotton canvas with leather handles.",
    price: 36,
    image: "https://picsum.photos/seed/fernhill-tote/800/600",
    alt: "Natural canvas tote bag hanging on a hook",
  },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function FeaturedProducts() {
  const handleAddToCart = (product: Product) => {
    toast.success(`${product.name} added to your cart`)
  }

  return (
    <section aria-labelledby="featured-products-heading" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2">
        <h2 id="featured-products-heading" className="text-2xl font-semibold text-foreground">
          Featured products
        </h2>
        <p className="text-muted-foreground">
          Small-batch goods picked by the Fernhill team this week.
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {PRODUCTS.map((product) => (
          <li key={product.id}>
            <Card className="group h-full gap-0 overflow-hidden py-0 shadow-none transition-colors duration-200 hover:border-primary focus-within:border-primary">
              <div className="aspect-[4/3] overflow-hidden border-b border-border bg-muted">
                <img
                  src={product.image}
                  alt={product.alt}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
              </div>

              <CardHeader className="gap-2 px-5 pt-5">
                {product.status && (
                  <div>
                    <Badge variant={product.status.variant}>{product.status.label}</Badge>
                  </div>
                )}
                <CardTitle className="text-base font-semibold text-card-foreground">
                  {product.name}
                </CardTitle>
                <CardDescription>{product.description}</CardDescription>
              </CardHeader>

              <CardContent className="px-5 pt-3 pb-5">
                <p className="text-lg font-semibold text-foreground">
                  {currency.format(product.price)}
                </p>
              </CardContent>

              <CardFooter className="px-5 pb-5">
                <Button
                  variant="outline"
                  className="w-full"
                  aria-label={`Add ${product.name} to cart`}
                  onClick={() => handleAddToCart(product)}
                >
                  <ShoppingCart className="size-4" />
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
