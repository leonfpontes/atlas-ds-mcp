import { useMemo, useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"

type Category = "Fruit" | "Vegetables" | "Dairy" | "Bakery" | "Pantry"

type Product = {
  id: string
  name: string
  category: Category
  price: string
  unit: string
}

const CATEGORIES: Category[] = [
  "Fruit",
  "Vegetables",
  "Dairy",
  "Bakery",
  "Pantry",
]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Gala Apples", category: "Fruit", price: "£2.40", unit: "per kg" },
  { id: "p2", name: "Conference Pears", category: "Fruit", price: "£2.90", unit: "per kg" },
  { id: "p3", name: "Blood Oranges", category: "Fruit", price: "£3.20", unit: "per kg" },
  { id: "p4", name: "Heritage Carrots", category: "Vegetables", price: "£1.80", unit: "per bunch" },
  { id: "p5", name: "Kale, Curly", category: "Vegetables", price: "£1.60", unit: "per bunch" },
  { id: "p6", name: "Spring Onions", category: "Vegetables", price: "£0.90", unit: "per bunch" },
  { id: "p7", name: "Whole Milk", category: "Dairy", price: "£1.55", unit: "per 2 pints" },
  { id: "p8", name: "Mature Cheddar", category: "Dairy", price: "£3.75", unit: "per 200 g" },
  { id: "p9", name: "Natural Yoghurt", category: "Dairy", price: "£2.10", unit: "per 500 g" },
  { id: "p10", name: "Sourdough Loaf", category: "Bakery", price: "£3.50", unit: "each" },
  { id: "p11", name: "Cinnamon Buns", category: "Bakery", price: "£2.25", unit: "pack of 4" },
  { id: "p12", name: "Rolled Oats", category: "Pantry", price: "£1.95", unit: "per 500 g" },
  { id: "p13", name: "Clear Honey", category: "Pantry", price: "£4.20", unit: "per 340 g" },
  { id: "p14", name: "Extra Virgin Olive Oil", category: "Pantry", price: "£6.80", unit: "per 500 ml" },
]

export default function ShopPage() {
  const [category, setCategory] = useState<Category>("Fruit")

  const visibleProducts = useMemo(
    () => PRODUCTS.filter((product) => product.category === category),
    [category]
  )

  const handleCategoryChange = (value: string) => {
    // A single ToggleGroup keeps one category selected, so ignore the empty value
    if (value) setCategory(value as Category)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Fernhill Market</h1>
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
          {CATEGORIES.map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"} in {category}
      </p>

      {visibleProducts.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <li key={product.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>{product.name}</CardTitle>
                  <CardDescription>{product.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-base font-medium text-foreground">{product.price}</p>
                  <p className="text-sm text-muted-foreground">{product.unit}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No products in this category yet.</p>
      )}
    </main>
  )
}
