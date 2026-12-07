import { useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"

type Category = "fruit" | "vegetables" | "dairy" | "bakery" | "pantry"

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "fruit", label: "Fruit" },
  { value: "vegetables", label: "Vegetables" },
  { value: "dairy", label: "Dairy" },
  { value: "bakery", label: "Bakery" },
  { value: "pantry", label: "Pantry" },
]

const PRODUCTS: { id: string; name: string; unit: string; price: number; category: Category }[] = [
  { id: "p1", name: "Braeburn apples", unit: "1 kg bag", price: 3.2, category: "fruit" },
  { id: "p2", name: "Conference pears", unit: "4 pack", price: 2.6, category: "fruit" },
  { id: "p3", name: "Strawberries", unit: "400 g punnet", price: 3.5, category: "fruit" },
  { id: "p4", name: "Heritage carrots", unit: "750 g", price: 1.9, category: "vegetables" },
  { id: "p5", name: "Cavolo nero", unit: "200 g bunch", price: 2.1, category: "vegetables" },
  { id: "p6", name: "Maris Piper potatoes", unit: "2 kg", price: 2.4, category: "vegetables" },
  { id: "p7", name: "Whole milk", unit: "2 pints", price: 1.45, category: "dairy" },
  { id: "p8", name: "Mature cheddar", unit: "350 g", price: 4.8, category: "dairy" },
  { id: "p9", name: "Greek-style yoghurt", unit: "500 g", price: 2.25, category: "dairy" },
  { id: "p10", name: "Sourdough loaf", unit: "800 g", price: 4.0, category: "bakery" },
  { id: "p11", name: "Cinnamon buns", unit: "4 pack", price: 3.6, category: "bakery" },
  { id: "p12", name: "Rolled oats", unit: "1 kg", price: 2.3, category: "pantry" },
  { id: "p13", name: "Wildflower honey", unit: "340 g jar", price: 5.5, category: "pantry" },
  { id: "p14", name: "Extra virgin olive oil", unit: "500 ml", price: 6.75, category: "pantry" },
]

const price = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })

export default function ShopCategoryFilters() {
  const [category, setCategory] = useState<Category>("fruit")
  const active = CATEGORIES.find((c) => c.value === category)!
  const products = PRODUCTS.filter((p) => p.category === category)

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Fernhill Market</h1>
        <p className="text-sm text-muted-foreground">Fresh from local growers and makers.</p>
      </header>

      <div className="overflow-x-auto">
        <ToggleGroup
          type="single"
          value={category}
          onValueChange={(value) => {
            if (value) setCategory(value as Category)
          }}
          aria-label="Product category"
        >
          {CATEGORIES.map((c) => (
            <ToggleGroupItem key={c.value} value={c.value} className="px-4">
              {c.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{active.label}</CardTitle>
          <CardDescription aria-live="polite">
            {products.length} {products.length === 1 ? "product" : "products"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {products.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 py-3">
                <div className="flex flex-col">
                  <span className="font-medium text-foreground">{p.name}</span>
                  <span className="text-sm text-muted-foreground">{p.unit}</span>
                </div>
                <span className="font-medium tabular-nums text-foreground">{price.format(p.price)}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </main>
  )
}
