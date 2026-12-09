import { useMemo, useState } from "react"
import { PackageX, SlidersHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry", "Household"] as const
type Category = (typeof CATEGORIES)[number]

type Product = {
  id: string
  name: string
  category: Category
  price: number
  inStock: boolean
  tileClassName: string
}

type Filters = {
  categories: Category[]
  priceRange: [number, number]
  inStockOnly: boolean
}

const PRICE_MIN = 0
const PRICE_MAX = 50
const PRICE_STEP = 1

const DEFAULT_FILTERS: Filters = {
  categories: [],
  priceRange: [PRICE_MIN, PRICE_MAX],
  inStockOnly: false,
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Heirloom Tomatoes", category: "Produce", price: 4.5, inStock: true, tileClassName: "bg-emerald-100" },
  { id: "p2", name: "Organic Kale Bunch", category: "Produce", price: 3.25, inStock: true, tileClassName: "bg-green-100" },
  { id: "p3", name: "Sourdough Loaf", category: "Bakery", price: 7, inStock: true, tileClassName: "bg-amber-100" },
  { id: "p4", name: "Cinnamon Rolls (4)", category: "Bakery", price: 9.75, inStock: false, tileClassName: "bg-orange-100" },
  { id: "p5", name: "Whole Milk, 1 gal", category: "Dairy", price: 5.2, inStock: true, tileClassName: "bg-sky-100" },
  { id: "p6", name: "Aged Cheddar", category: "Dairy", price: 12.4, inStock: true, tileClassName: "bg-yellow-100" },
  { id: "p7", name: "Greek Yogurt", category: "Dairy", price: 6.1, inStock: false, tileClassName: "bg-indigo-100" },
  { id: "p8", name: "Olive Oil, 500 ml", category: "Pantry", price: 18.9, inStock: true, tileClassName: "bg-lime-100" },
  { id: "p9", name: "Wildflower Honey", category: "Pantry", price: 11.5, inStock: true, tileClassName: "bg-yellow-50" },
  { id: "p10", name: "Stone-Ground Oats", category: "Pantry", price: 4.8, inStock: true, tileClassName: "bg-stone-100" },
  { id: "p11", name: "Dish Soap, Lemon", category: "Household", price: 3.6, inStock: true, tileClassName: "bg-cyan-100" },
  { id: "p12", name: "Beeswax Wraps (3)", category: "Household", price: 14, inStock: false, tileClassName: "bg-rose-100" },
]

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function isPriceFiltered(range: [number, number]) {
  return range[0] !== PRICE_MIN || range[1] !== PRICE_MAX
}

function countActiveFilters(filters: Filters) {
  return (
    filters.categories.length +
    (isPriceFiltered(filters.priceRange) ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0)
  )
}

function applyFilters(products: Product[], filters: Filters) {
  const [min, max] = filters.priceRange
  return products.filter((product) => {
    if (filters.categories.length > 0 && !filters.categories.includes(product.category)) {
      return false
    }
    if (product.price < min || product.price > max) {
      return false
    }
    if (filters.inStockOnly && !product.inStock) {
      return false
    }
    return true
  })
}

export default function ProductListScreen() {
  const [applied, setApplied] = useState<Filters>(DEFAULT_FILTERS)
  const [draft, setDraft] = useState<Filters>(DEFAULT_FILTERS)
  const [sheetOpen, setSheetOpen] = useState(false)

  const visibleProducts = useMemo(() => applyFilters(PRODUCTS, applied), [applied])
  const draftCount = useMemo(() => applyFilters(PRODUCTS, draft).length, [draft])
  const activeCount = countActiveFilters(applied)

  function handleSheetOpenChange(next: boolean) {
    if (next) {
      setDraft(applied)
    }
    setSheetOpen(next)
  }

  function toggleCategory(category: Category, checked: boolean) {
    setDraft((current) => ({
      ...current,
      categories: checked
        ? [...current.categories, category]
        : current.categories.filter((c) => c !== category),
    }))
  }

  function handleApply() {
    setApplied(draft)
    setSheetOpen(false)
    toast.success(`Showing ${draftCount} ${draftCount === 1 ? "product" : "products"}`)
  }

  function handleClearAll() {
    setDraft(DEFAULT_FILTERS)
  }

  function handleClearApplied() {
    setApplied(DEFAULT_FILTERS)
    toast("Filters cleared")
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-4 px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">
            {visibleProducts.length} of {PRODUCTS.length} products
          </p>
        </div>

        <Sheet open={sheetOpen} onOpenChange={handleSheetOpenChange}>
          <Button
            variant="outline"
            className="relative md:hidden"
            onClick={() => handleSheetOpenChange(true)}
          >
            <SlidersHorizontal className="size-4" />
            Filters
            {activeCount > 0 && (
              <Badge className="ml-1 h-5 min-w-5 px-1.5">{activeCount}</Badge>
            )}
          </Button>

          <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-sm">
            <SheetHeader className="border-b px-4 py-4">
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Narrow down the products you see.</SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
              <section className="space-y-3">
                <h2 className="text-sm font-medium">Category</h2>
                <div className="space-y-3">
                  {CATEGORIES.map((category) => {
                    const id = `category-${category.toLowerCase()}`
                    return (
                      <div key={category} className="flex items-center gap-3">
                        <Checkbox
                          id={id}
                          checked={draft.categories.includes(category)}
                          onCheckedChange={(checked) => toggleCategory(category, checked === true)}
                        />
                        <Label htmlFor={id} className="font-normal">
                          {category}
                        </Label>
                      </div>
                    )
                  })}
                </div>
              </section>

              <Separator />

              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-medium">Price range</h2>
                  <span className="text-sm tabular-nums text-muted-foreground">
                    {currency.format(draft.priceRange[0])} – {currency.format(draft.priceRange[1])}
                  </span>
                </div>
                <Slider
                  min={PRICE_MIN}
                  max={PRICE_MAX}
                  step={PRICE_STEP}
                  value={draft.priceRange}
                  onValueChange={(value) =>
                    setDraft((current) => ({
                      ...current,
                      priceRange: [value[0], value[1]] as [number, number],
                    }))
                  }
                  aria-label="Price range"
                />
              </section>

              <Separator />

              <section className="flex items-center gap-3">
                <Checkbox
                  id="in-stock-only"
                  checked={draft.inStockOnly}
                  onCheckedChange={(checked) =>
                    setDraft((current) => ({ ...current, inStockOnly: checked === true }))
                  }
                />
                <Label htmlFor="in-stock-only" className="font-normal">
                  In stock only
                </Label>
              </section>
            </div>

            <SheetFooter className="flex-row gap-2 border-t px-4 py-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleClearAll}
                disabled={countActiveFilters(draft) === 0}
              >
                Clear all
              </Button>
              <Button className="flex-1" onClick={handleApply}>
                Show {draftCount} {draftCount === 1 ? "product" : "products"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {activeCount > 0 && (
        <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm">
          <span>
            {activeCount} {activeCount === 1 ? "filter" : "filters"} applied
          </span>
          <Button variant="ghost" size="sm" onClick={handleClearApplied}>
            Reset
          </Button>
        </div>
      )}

      {visibleProducts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
          <PackageX className="size-10 text-muted-foreground" />
          <div className="space-y-1">
            <p className="font-medium">No products match these filters</p>
            <p className="text-sm text-muted-foreground">Try widening the price range or clearing a category.</p>
          </div>
          <Button variant="outline" onClick={handleClearApplied}>
            Clear filters
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <li
              key={product.id}
              className="flex flex-col overflow-hidden rounded-xl border bg-card"
            >
              <div className={`aspect-square w-full ${product.tileClassName}`} />
              <div className="flex flex-1 flex-col gap-2 p-3">
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground">{product.category}</p>
                  <h3 className="line-clamp-2 text-sm font-medium leading-snug">{product.name}</h3>
                </div>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold tabular-nums">
                    {currency.format(product.price)}
                  </span>
                  {product.inStock ? (
                    <Badge variant="secondary">In stock</Badge>
                  ) : (
                    <Badge variant="outline">Sold out</Badge>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
