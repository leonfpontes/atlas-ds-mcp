import { useMemo, useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const CATEGORIES = [
  { value: "fruit", label: "Fruit" },
  { value: "vegetables", label: "Vegetables" },
  { value: "dairy", label: "Dairy" },
  { value: "bakery", label: "Bakery" },
  { value: "pantry", label: "Pantry" },
] as const

type CategoryValue = (typeof CATEGORIES)[number]["value"]

type Product = {
  id: string
  name: string
  category: CategoryValue
  price: string
  unit: string
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Gala Apples", category: "fruit", price: "$3.20", unit: "per kg" },
  { id: "p2", name: "Blood Oranges", category: "fruit", price: "$4.50", unit: "per kg" },
  { id: "p3", name: "Ripe Bananas", category: "fruit", price: "$2.10", unit: "per kg" },
  { id: "p4", name: "Heirloom Carrots", category: "vegetables", price: "$2.80", unit: "per bunch" },
  { id: "p5", name: "Baby Spinach", category: "vegetables", price: "$3.60", unit: "per 200 g" },
  { id: "p6", name: "Red Onions", category: "vegetables", price: "$1.90", unit: "per kg" },
  { id: "p7", name: "Whole Milk", category: "dairy", price: "$2.40", unit: "1 L" },
  { id: "p8", name: "Aged Cheddar", category: "dairy", price: "$6.75", unit: "250 g" },
  { id: "p9", name: "Greek Yogurt", category: "dairy", price: "$4.20", unit: "500 g" },
  { id: "p10", name: "Sourdough Loaf", category: "bakery", price: "$5.50", unit: "800 g" },
  { id: "p11", name: "Cinnamon Buns", category: "bakery", price: "$4.90", unit: "pack of 4" },
  { id: "p12", name: "Rolled Oats", category: "pantry", price: "$3.40", unit: "1 kg" },
  { id: "p13", name: "Wildflower Honey", category: "pantry", price: "$7.20", unit: "340 g" },
]

export default function ShopCategoryFilter() {
  const [category, setCategory] = useState<CategoryValue>("fruit")

  const visibleProducts = useMemo(
    () => PRODUCTS.filter((product) => product.category === category),
    [category]
  )

  const activeLabel = CATEGORIES.find((c) => c.value === category)?.label ?? ""

  function handleCategoryChange(value: string) {
    // A single ToggleGroup sends "" when the active item is pressed again.
    // Keep one category selected at all times.
    if (value) {
      setCategory(value as CategoryValue)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Fernhill Market</h1>
        <p className="text-sm text-muted-foreground">Shop by category</p>
      </header>

      <div className="overflow-x-auto pb-1">
        <ToggleGroup
          type="single"
          variant="outline"
          value={category}
          onValueChange={handleCategoryChange}
          aria-label="Product categories"
          className="w-max"
        >
          {CATEGORIES.map((c) => (
            <ToggleGroupItem key={c.value} value={c.value}>
              {c.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <section aria-live="polite" className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          {visibleProducts.length} products in {activeLabel}
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <Card key={product.id}>
              <CardHeader>
                <CardTitle>{product.name}</CardTitle>
                <CardDescription>{product.unit}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-base font-medium text-foreground">{product.price}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}
