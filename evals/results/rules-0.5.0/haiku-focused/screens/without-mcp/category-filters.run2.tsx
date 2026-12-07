import { useState } from "react"
import { Apple, Carrot, Croissant, Milk, Wheat } from "lucide-react"
import { Button } from "@/components/ui/button"

type CategoryId = "all" | "fruit" | "vegetables" | "dairy" | "bakery" | "pantry"

type Category = {
  id: CategoryId
  label: string
  icon: React.ComponentType<{ className?: string }>
}

type Product = {
  id: string
  name: string
  price: string
  category: Exclude<CategoryId, "all">
}

const CATEGORIES: Category[] = [
  { id: "all", label: "All", icon: Wheat },
  { id: "fruit", label: "Fruit", icon: Apple },
  { id: "vegetables", label: "Vegetables", icon: Carrot },
  { id: "dairy", label: "Dairy", icon: Milk },
  { id: "bakery", label: "Bakery", icon: Croissant },
  { id: "pantry", label: "Pantry", icon: Wheat },
]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Gala Apples (1kg)", price: "$4.20", category: "fruit" },
  { id: "p2", name: "Ripe Bananas (bunch)", price: "$2.85", category: "fruit" },
  { id: "p3", name: "Blood Oranges (6 pack)", price: "$5.10", category: "fruit" },
  { id: "p4", name: "Heirloom Carrots", price: "$3.40", category: "vegetables" },
  { id: "p5", name: "Baby Spinach (200g)", price: "$3.95", category: "vegetables" },
  { id: "p6", name: "Red Capsicum", price: "$1.80", category: "vegetables" },
  { id: "p7", name: "Whole Milk (2L)", price: "$3.60", category: "dairy" },
  { id: "p8", name: "Aged Cheddar (250g)", price: "$6.75", category: "dairy" },
  { id: "p9", name: "Greek Yoghurt (500g)", price: "$4.50", category: "dairy" },
  { id: "p10", name: "Sourdough Loaf", price: "$6.20", category: "bakery" },
  { id: "p11", name: "Butter Croissants (4)", price: "$5.40", category: "bakery" },
  { id: "p12", name: "Cinnamon Buns (2)", price: "$4.10", category: "bakery" },
  { id: "p13", name: "Rolled Oats (1kg)", price: "$3.25", category: "pantry" },
  { id: "p14", name: "Wildflower Honey (340g)", price: "$8.90", category: "pantry" },
  { id: "p15", name: "Extra Virgin Olive Oil", price: "$12.50", category: "pantry" },
]

export default function ShopPage() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all")

  const visibleProducts =
    activeCategory === "all"
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === activeCategory)

  const activeLabel =
    CATEGORIES.find((category) => category.id === activeCategory)?.label ?? "All"

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Fernhill Market</h1>
        <p className="text-sm text-muted-foreground">
          Showing {visibleProducts.length} {visibleProducts.length === 1 ? "item" : "items"} in {activeLabel}
        </p>
      </header>

      <nav aria-label="Product categories" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <div role="group" aria-label="Filter by category" className="flex w-max gap-2 pb-1">
          {CATEGORIES.map((category) => {
            const isActive = category.id === activeCategory
            const Icon = category.icon
            return (
              <Button
                key={category.id}
                type="button"
                size="sm"
                variant={isActive ? "default" : "outline"}
                aria-pressed={isActive}
                onClick={() => setActiveCategory(category.id)}
                className="shrink-0 rounded-full"
              >
                <Icon className="size-4" aria-hidden="true" />
                {category.label}
              </Button>
            )
          })}
        </div>
      </nav>

      <section aria-live="polite" aria-label={`${activeLabel} products`}>
        {visibleProducts.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No products in this category yet.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <li
                key={product.id}
                className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-4 text-card-foreground shadow-sm"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">
                    {CATEGORIES.find((c) => c.id === product.category)?.label}
                  </span>
                  <h2 className="font-medium leading-snug">{product.name}</h2>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{product.price}</span>
                  <Button size="sm" variant="secondary">
                    Add
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
