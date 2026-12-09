import { ShoppingCart } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"

type Product = {
  id: string
  name: string
  category: string
  description: string
  price: number
}

const PRODUCTS: Product[] = [
  { id: "p-1", name: "Sourdough Loaf", category: "Bakery", description: "Stone-baked, 24-hour ferment.", price: 6.5 },
  { id: "p-2", name: "Wild Honey Jar", category: "Pantry", description: "Raw honey from meadow hives.", price: 12 },
  { id: "p-3", name: "Cold-Pressed Olive Oil", category: "Pantry", description: "Single estate, 500 ml bottle.", price: 18.9 },
  { id: "p-4", name: "Seasonal Greens Box", category: "Produce", description: "Picked this week, about 1 kg.", price: 24 },
  { id: "p-5", name: "Oat Milk, Barista Blend", category: "Dairy-free", description: "Foams well, 1 litre carton.", price: 3.4 },
  { id: "p-6", name: "Dark Roast Coffee Beans", category: "Coffee", description: "Medium-dark, whole bean, 250 g.", price: 14.25 },
]

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export default function FeaturedProductsPage() {
  const handleAddToCart = (product: Product) => {
    toast.success(`${product.name} added to cart`)
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Featured products</h2>
        <p className="text-sm text-muted-foreground">Picked by our team this week from local growers and makers.</p>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PRODUCTS.map((product) => (
          <li key={product.id}>
            <Card className="group h-full gap-4 overflow-hidden pt-0 transition-colors duration-200 hover:border-primary focus-within:border-primary">
              <div className="aspect-[4/3] w-full overflow-hidden border-b bg-muted">
                <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground transition-transform duration-300 group-hover:scale-105">
                  Product image
                </div>
              </div>

              <CardHeader className="gap-1">
                <div>
                  <Badge variant="secondary">{product.category}</Badge>
                </div>
                <CardTitle className="text-lg">{product.name}</CardTitle>
                <CardDescription>{product.description}</CardDescription>
              </CardHeader>

              <CardContent>
                <p className="text-xl font-semibold text-foreground">{currency.format(product.price)}</p>
              </CardContent>

              <CardFooter className="mt-auto">
                <Button
                  variant="outline"
                  className="w-full group-hover:border-primary group-hover:text-primary"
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
