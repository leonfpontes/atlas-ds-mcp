import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"

type Category = "Fruit" | "Vegetables" | "Dairy" | "Bakery" | "Pantry"
type FilterValue = "All" | Category

type Product = {
  id: string
  name: string
  category: Category
  price: string
  unit: string
}

const FILTERS: FilterValue[] = ["All", "Fruit", "Vegetables", "Dairy", "Bakery", "Pantry"]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Honeycrisp Apples", category: "Fruit", price: "$4.49", unit: "per lb" },
  { id: "p2", name: "Bananas", category: "Fruit", price: "$0.29", unit: "each" },
  { id: "p3", name: "Strawberries", category: "Fruit", price: "$3.99", unit: "1 lb punnet" },
  { id: "p4", name: "Carrots", category: "Vegetables", price: "$1.89", unit: "2 lb bag" },
  { id: "p5", name: "Baby Spinach", category: "Vegetables", price: "$2.99", unit: "5 oz" },
  { id: "p6", name: "Curly Kale", category: "Vegetables", price: "$2.49", unit: "bunch" },
  { id: "p7", name: "Whole Milk", category: "Dairy", price: "$3.79", unit: "1 gal" },
  { id: "p8", name: "Sharp Cheddar", category: "Dairy", price: "$5.49", unit: "8 oz block" },
  { id: "p9", name: "Greek Yogurt", category: "Dairy", price: "$4.29", unit: "32 oz" },
  { id: "p10", name: "Sourdough Loaf", category: "Bakery", price: "$5.25", unit: "750 g" },
  { id: "p11", name: "Butter Croissants", category: "Bakery", price: "$6.99", unit: "pack of 4" },
  { id: "p12", name: "Rye Bread", category: "Bakery", price: "$4.75", unit: "600 g" },
  { id: "p13", name: "Extra Virgin Olive Oil", category: "Pantry", price: "$9.99", unit: "500 ml" },
  { id: "p14", name: "Rolled Oats", category: "Pantry", price: "$3.49", unit: "42 oz" },
  { id: "p15", name: "Wildflower Honey", category: "Pantry", price: "$6.29", unit: "12 oz jar" },
]

export default function ShopCategoryFilter() {
  const [active, setActive] = useState<FilterValue>("All")

  const visibleProducts = useMemo(
    () =>
      active === "All"
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === active),
    [active],
  )

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Fernhill Market
        </h1>
        <p className="text-sm text-muted-foreground">Shop by category</p>
      </header>

      <div
        role="group"
        aria-label="Filter products by category"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
      >
        {FILTERS.map((filter) => {
          const isActive = filter === active
          return (
            <Button
              key={filter}
              type="button"
              size="sm"
              variant={isActive ? "default" : "outline"}
              aria-pressed={isActive}
              onClick={() => setActive(filter)}
              className="shrink-0 rounded-full"
            >
              {filter}
            </Button>
          )
        })}
      </div>

      <p aria-live="polite" className="text-sm text-muted-foreground">
        Showing {visibleProducts.length}{" "}
        {visibleProducts.length === 1 ? "product" : "products"}
        {active !== "All" ? ` in ${active}` : ""}
      </p>

      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {visibleProducts.map((product) => (
          <li
            key={product.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground"
          >
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {product.category}
              </p>
              <h2 className="font-medium leading-snug text-foreground">
                {product.name}
              </h2>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold text-foreground">{product.price}</span>
              <span className="text-xs text-muted-foreground">{product.unit}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
