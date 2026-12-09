import { useMemo, useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

type Category = "Fruit" | "Vegetables" | "Dairy" | "Bakery" | "Pantry"

type Product = {
  id: string
  name: string
  category: Category
  price: string
  unit: string
  inStock: boolean
}

const CATEGORIES: Category[] = ["Fruit", "Vegetables", "Dairy", "Bakery", "Pantry"]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Honeycrisp Apples", category: "Fruit", price: "$4.49", unit: "per lb", inStock: true },
  { id: "p2", name: "Navel Oranges", category: "Fruit", price: "$5.99", unit: "per 3 lb bag", inStock: true },
  { id: "p3", name: "Ripe Bananas", category: "Fruit", price: "$0.29", unit: "each", inStock: false },
  { id: "p4", name: "Baby Spinach", category: "Vegetables", price: "$3.49", unit: "5 oz clamshell", inStock: true },
  { id: "p5", name: "Heirloom Carrots", category: "Vegetables", price: "$2.99", unit: "1 lb bunch", inStock: true },
  { id: "p6", name: "Red Bell Peppers", category: "Vegetables", price: "$1.25", unit: "each", inStock: true },
  { id: "p7", name: "Whole Milk", category: "Dairy", price: "$4.19", unit: "1 gal", inStock: true },
  { id: "p8", name: "Greek Yogurt", category: "Dairy", price: "$5.49", unit: "32 oz tub", inStock: true },
  { id: "p9", name: "Sharp Cheddar", category: "Dairy", price: "$6.79", unit: "8 oz block", inStock: false },
  { id: "p10", name: "Sourdough Loaf", category: "Bakery", price: "$6.50", unit: "1.5 lb", inStock: true },
  { id: "p11", name: "Cinnamon Rolls", category: "Bakery", price: "$7.25", unit: "pack of 4", inStock: true },
  { id: "p12", name: "Rye Baguette", category: "Bakery", price: "$4.75", unit: "each", inStock: true },
  { id: "p13", name: "Rolled Oats", category: "Pantry", price: "$3.89", unit: "42 oz canister", inStock: true },
  { id: "p14", name: "Extra Virgin Olive Oil", category: "Pantry", price: "$11.99", unit: "500 ml", inStock: true },
  { id: "p15", name: "Wildflower Honey", category: "Pantry", price: "$8.49", unit: "12 oz jar", inStock: false },
]

export default function ShopCategoryFilters() {
  const [activeCategory, setActiveCategory] = useState<Category>("Fruit")

  const visibleProducts = useMemo(
    () => PRODUCTS.filter((product) => product.category === activeCategory),
    [activeCategory]
  )

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Fernhill Market</h1>
        <p className="text-sm text-muted-foreground">Shop by category</p>
      </header>

      <nav aria-label="Product categories" className="-mx-4 md:mx-0">
        <div
          role="group"
          aria-label="Filter products by category"
          className="flex gap-2 overflow-x-auto px-4 pb-2 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {CATEGORIES.map((category) => {
            const isActive = category === activeCategory
            return (
              <Button
                key={category}
                type="button"
                size="sm"
                variant={isActive ? "default" : "outline"}
                aria-pressed={isActive}
                onClick={() => setActiveCategory(category)}
                className="shrink-0 rounded-full px-4"
              >
                {isActive && <Check aria-hidden="true" className="size-4" />}
                {category}
              </Button>
            )
          })}
        </div>
      </nav>

      <section aria-live="polite" aria-label={`${activeCategory} products`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium">{activeCategory}</h2>
          <span className="text-sm text-muted-foreground">
            {visibleProducts.length} {visibleProducts.length === 1 ? "item" : "items"}
          </span>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <li key={product.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">{product.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex items-baseline gap-2">
                  <span className="text-lg font-semibold">{product.price}</span>
                  <span className="text-sm text-muted-foreground">{product.unit}</span>
                </CardContent>
                <CardFooter>
                  {product.inStock ? (
                    <Badge variant="secondary">In stock</Badge>
                  ) : (
                    <Badge variant="outline">Out of stock</Badge>
                  )}
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
