import { useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Badge } from "@/components/ui/badge"

type Category = "Fruit" | "Vegetables" | "Dairy" | "Bakery" | "Pantry"

type Product = {
  id: string
  name: string
  category: Category
  price: string
  unit: string
}

const CATEGORIES: Category[] = ["Fruit", "Vegetables", "Dairy", "Bakery", "Pantry"]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Gala apples", category: "Fruit", price: "£2.40", unit: "per kg" },
  { id: "p2", name: "Blood oranges", category: "Fruit", price: "£3.10", unit: "per kg" },
  { id: "p3", name: "Wild strawberries", category: "Fruit", price: "£3.75", unit: "per 250 g" },
  { id: "p4", name: "Heritage carrots", category: "Vegetables", price: "£1.90", unit: "per bunch" },
  { id: "p5", name: "Purple sprouting broccoli", category: "Vegetables", price: "£2.60", unit: "per head" },
  { id: "p6", name: "Oak-smoked leeks", category: "Vegetables", price: "£1.45", unit: "each" },
  { id: "p7", name: "Whole milk", category: "Dairy", price: "£1.35", unit: "per 1 L" },
  { id: "p8", name: "Cultured butter", category: "Dairy", price: "£2.85", unit: "per 250 g" },
  { id: "p9", name: "Sheep's milk yoghurt", category: "Dairy", price: "£2.20", unit: "per 500 g" },
  { id: "p10", name: "Sourdough loaf", category: "Bakery", price: "£3.50", unit: "each" },
  { id: "p11", name: "Cinnamon buns", category: "Bakery", price: "£2.95", unit: "pack of 4" },
  { id: "p12", name: "Rye crispbread", category: "Bakery", price: "£2.10", unit: "per pack" },
  { id: "p13", name: "Wholegrain oats", category: "Pantry", price: "£1.80", unit: "per 500 g" },
  { id: "p14", name: "Clear honey", category: "Pantry", price: "£4.25", unit: "per 340 g" },
  { id: "p15", name: "Cold-pressed rapeseed oil", category: "Pantry", price: "£5.00", unit: "per 500 ml" },
]

export default function ShopPage() {
  const [category, setCategory] = useState<Category>("Fruit")

  const visibleProducts = PRODUCTS.filter((p) => p.category === category)

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Fernhill Market</h1>
        <p className="text-sm text-muted-foreground">Shop by category</p>
      </header>

      <div className="-mx-4 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        <ToggleGroup
          type="single"
          variant="outline"
          value={category}
          aria-label="Filter products by category"
          onValueChange={(next) => {
            // Single mode reports "" when the active item is tapped again; keep the current category.
            if (next) setCategory(next as Category)
          }}
          className="w-max"
        >
          {CATEGORIES.map((c) => (
            <ToggleGroupItem
              key={c}
              value={c}
              aria-label={`Show ${c}`}
              className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary"
            >
              {c}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <section aria-live="polite" aria-label={`${category} products`} className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-foreground">{category}</h2>
          <Badge variant="secondary">
            {visibleProducts.length} {visibleProducts.length === 1 ? "item" : "items"}
          </Badge>
        </div>

        <ul className="divide-y divide-border rounded-md border border-border">
          {visibleProducts.map((product) => (
            <li key={product.id} className="flex items-center justify-between gap-4 p-4">
              <span className="text-sm font-medium text-foreground">{product.name}</span>
              <span className="text-sm text-muted-foreground">
                {product.price} <span className="text-xs">{product.unit}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
