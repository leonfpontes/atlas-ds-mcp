import { ShoppingBag } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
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
  description: string
  price: number
}

const PRODUCTS: Product[] = [
  {
    id: "p-1",
    name: "Stoneware Pour-Over Set",
    category: "Kitchen",
    description: "Dripper and carafe in matte glazed stoneware.",
    price: 48,
  },
  {
    id: "p-2",
    name: "Wildflower Honey",
    category: "Pantry",
    description: "Raw, unfiltered honey from local meadows. 340 g.",
    price: 12.5,
  },
  {
    id: "p-3",
    name: "Linen Tea Towels, Set of 2",
    category: "Home",
    description: "Lightweight stonewashed linen, 50 × 70 cm.",
    price: 22,
  },
  {
    id: "p-4",
    name: "Cold-Pressed Olive Oil",
    category: "Pantry",
    description: "Single-estate oil with a grassy finish. 500 ml.",
    price: 18.95,
  },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Toaster />

      <section aria-labelledby="featured-heading">
        <div className="mb-8">
          <h2
            id="featured-heading"
            className="text-2xl font-semibold tracking-tight text-foreground"
          >
            Featured products
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Picked this week from our shelves.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((product) => (
            <li key={product.id} className="flex">
              <Card className="group flex h-full w-full flex-col gap-0 overflow-hidden p-0 transition-colors duration-200 hover:border-primary focus-within:border-primary">
                <div className="aspect-[4/3] overflow-hidden border-b border-border bg-muted">
                  <div
                    role="img"
                    aria-label={`${product.name} photo`}
                    className="size-full bg-muted transition-transform duration-300 ease-out motion-safe:group-hover:scale-105"
                  />
                </div>

                <CardHeader className="gap-1 px-5 pt-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {product.category}
                  </p>
                  <CardTitle className="text-base font-medium text-foreground">
                    {product.name}
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    {product.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="px-5 pt-3 pb-0">
                  <p className="text-lg font-semibold tabular-nums text-foreground">
                    {currency.format(product.price)}
                  </p>
                </CardContent>

                <CardFooter className="mt-auto px-5 pt-5 pb-5">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() =>
                      toast.success(`${product.name} added to cart`)
                    }
                  >
                    <ShoppingBag />
                    Add to cart
                    <span className="sr-only">: {product.name}</span>
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
