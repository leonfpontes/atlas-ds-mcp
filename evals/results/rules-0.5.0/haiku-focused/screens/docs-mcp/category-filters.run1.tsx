import { useMemo, useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type Category = "Fruit" | "Vegetables" | "Dairy" | "Bakery" | "Pantry"

type Product = {
  id: string
  name: string
  unit: string
  price: string
  category: Category
}

const CATEGORIES: Category[] = ["Fruit", "Vegetables", "Dairy", "Bakery", "Pantry"]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Gala Apples", unit: "1 kg bag", price: "$4.20", category: "Fruit" },
  { id: "p2", name: "Ripe Bananas", unit: "6 pack", price: "$2.80", category: "Fruit" },
  { id: "p3", name: "Blood Oranges", unit: "1 kg bag", price: "$5.10", category: "Fruit" },
  { id: "p4", name: "Heirloom Carrots", unit: "500 g bunch", price: "$3.40", category: "Vegetables" },
  { id: "p5", name: "Spinach Leaves", unit: "200 g tub", price: "$2.90", category: "Vegetables" },
  { id: "p6", name: "Red Onions", unit: "1 kg bag", price: "$2.30", category: "Vegetables" },
  { id: "p7", name: "Whole Milk", unit: "1 L bottle", price: "$2.10", category: "Dairy" },
  { id: "p8", name: "Aged Cheddar", unit: "250 g block", price: "$6.50", category: "Dairy" },
  { id: "p9", name: "Greek Yoghurt", unit: "500 g tub", price: "$4.00", category: "Dairy" },
  { id: "p10", name: "Sourdough Loaf", unit: "800 g loaf", price: "$5.60", category: "Bakery" },
  { id: "p11", name: "Cinnamon Buns", unit: "4 pack", price: "$4.90", category: "Bakery" },
  { id: "p12", name: "Rye Crispbread", unit: "200 g pack", price: "$3.20", category: "Bakery" },
  { id: "p13", name: "Rolled Oats", unit: "1 kg bag", price: "$3.75", category: "Pantry" },
  { id: "p14", name: "Wildflower Honey", unit: "340 g jar", price: "$7.20", category: "Pantry" },
  { id: "p15", name: "Cold-Pressed Olive Oil", unit: "500 ml bottle", price: "$9.80", category: "Pantry" },
]

export default function ShopPage() {
  const [category, setCategory] = useState<Category>("Fruit")

  const visibleProducts = useMemo(
    () => PRODUCTS.filter((product) => product.category === category),
    [category]
  )

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">Fresh from local growers</p>
        </header>

        <div className="overflow-x-auto pb-1">
          <ToggleGroup
            type="single"
            variant="outline"
            value={category}
            onValueChange={(value) => {
              // Ignore the empty value so one category always stays active.
              if (value) setCategory(value as Category)
            }}
            aria-label="Filter products by category"
            className="w-max"
          >
            {CATEGORIES.map((item) => (
              <ToggleGroupItem key={item} value={item}>
                {item}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <section aria-labelledby="products-heading" aria-live="polite" className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="products-heading" className="text-lg font-semibold">
              {category}
            </h2>
            <p className="text-sm text-muted-foreground">
              {visibleProducts.length} {visibleProducts.length === 1 ? "item" : "items"}
            </p>
          </div>

          {visibleProducts.length > 0 ? (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <li key={product.id}>
                  <Card className="h-full">
                    <CardHeader>
                      <CardTitle className="text-base">{product.name}</CardTitle>
                      <CardDescription>{product.unit}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm font-medium tabular-nums">{product.price}</p>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No products in this category yet.</p>
          )}
        </section>
      </div>
    </main>
  )
}
