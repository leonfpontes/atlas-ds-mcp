import { useMemo, useState } from "react"
import { SlidersHorizontal, X, PackageX } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

type Product = {
  id: string
  name: string
  category: string
  price: number
  inStock: boolean
}

type Filters = {
  categories: string[]
  minPrice: string
  maxPrice: string
  inStockOnly: boolean
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Stone-Milled Oat Flour", category: "Pantry", price: 6.5, inStock: true },
  { id: "p2", name: "Wild Honey, 500 g", category: "Pantry", price: 12.0, inStock: true },
  { id: "p3", name: "Cold-Pressed Olive Oil", category: "Pantry", price: 18.75, inStock: false },
  { id: "p4", name: "Heirloom Tomatoes", category: "Produce", price: 4.25, inStock: true },
  { id: "p5", name: "Baby Spinach, 250 g", category: "Produce", price: 3.1, inStock: true },
  { id: "p6", name: "Fuji Apples (1 kg)", category: "Produce", price: 5.4, inStock: false },
  { id: "p7", name: "Sourdough Loaf", category: "Bakery", price: 7.5, inStock: true },
  { id: "p8", name: "Cardamom Morning Buns", category: "Bakery", price: 4.0, inStock: true },
  { id: "p9", name: "Plant-Based Dish Soap", category: "Household", price: 5.99, inStock: true },
  { id: "p10", name: "Beeswax Wraps (3-pack)", category: "Household", price: 14.5, inStock: false },
  { id: "p11", name: "Cold Brew Concentrate", category: "Beverages", price: 9.25, inStock: true },
  { id: "p12", name: "Sparkling Yuzu Water", category: "Beverages", price: 2.8, inStock: true },
]

const ALL_CATEGORIES = Array.from(new Set(PRODUCTS.map((p) => p.category))).sort()

const DEFAULT_FILTERS: Filters = {
  categories: [],
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function parsePrice(value: string): number | null {
  if (value.trim() === "") return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function validatePriceRange(filters: Filters): string | null {
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)
  if (min !== null && min < 0) return "Minimum price can't be negative."
  if (max !== null && max < 0) return "Maximum price can't be negative."
  if (min !== null && max !== null && min > max) return "Minimum price must be lower than maximum."
  return null
}

function applyFilters(products: Product[], filters: Filters): Product[] {
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)

  return products.filter((product) => {
    if (filters.categories.length > 0 && !filters.categories.includes(product.category)) {
      return false
    }
    if (min !== null && product.price < min) return false
    if (max !== null && product.price > max) return false
    if (filters.inStockOnly && !product.inStock) return false
    return true
  })
}

function countActiveFilters(filters: Filters): number {
  let count = filters.categories.length
  if (parsePrice(filters.minPrice) !== null || parsePrice(filters.maxPrice) !== null) count += 1
  if (filters.inStockOnly) count += 1
  return count
}

export default function ProductListScreen() {
  const [applied, setApplied] = useState<Filters>(DEFAULT_FILTERS)
  const [draft, setDraft] = useState<Filters>(DEFAULT_FILTERS)
  const [open, setOpen] = useState(false)

  const visibleProducts = useMemo(() => applyFilters(PRODUCTS, applied), [applied])
  const activeCount = countActiveFilters(applied)
  const draftError = validatePriceRange(draft)

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) setDraft(applied)
    setOpen(nextOpen)
  }

  function toggleDraftCategory(category: string, checked: boolean) {
    setDraft((prev) => ({
      ...prev,
      categories: checked
        ? [...prev.categories, category]
        : prev.categories.filter((c) => c !== category),
    }))
  }

  function handleApply() {
    if (draftError) return
    const count = applyFilters(PRODUCTS, draft).length
    setApplied(draft)
    setOpen(false)
    toast.success(`Showing ${count} ${count === 1 ? "product" : "products"}`)
  }

  function handleResetDraft() {
    setDraft(DEFAULT_FILTERS)
  }

  function handleClearAll() {
    setApplied(DEFAULT_FILTERS)
    setDraft(DEFAULT_FILTERS)
    toast("Filters cleared")
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-4 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">
            {visibleProducts.length} of {PRODUCTS.length} products
          </p>
        </div>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline" className="relative shrink-0 gap-2">
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <Badge className="ml-1 px-1.5 py-0 text-xs">{activeCount}</Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-sm">
            <SheetHeader className="border-b p-4">
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>
                Narrow the list by category, price, and availability.
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-6 overflow-y-auto p-4">
              <section className="space-y-3">
                <h2 className="text-sm font-medium">Category</h2>
                <div className="space-y-3">
                  {ALL_CATEGORIES.map((category) => {
                    const id = `category-${category.toLowerCase().replace(/\s+/g, "-")}`
                    return (
                      <div key={category} className="flex items-center gap-3">
                        <Checkbox
                          id={id}
                          checked={draft.categories.includes(category)}
                          onCheckedChange={(checked) =>
                            toggleDraftCategory(category, checked === true)
                          }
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

              <section className="space-y-3">
                <h2 className="text-sm font-medium">Price range</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="min-price" className="text-xs text-muted-foreground">
                      Min
                    </Label>
                    <Input
                      id="min-price"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.01"
                      placeholder="0"
                      value={draft.minPrice}
                      aria-invalid={draftError !== null}
                      onChange={(e) => setDraft((prev) => ({ ...prev, minPrice: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="max-price" className="text-xs text-muted-foreground">
                      Max
                    </Label>
                    <Input
                      id="max-price"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.01"
                      placeholder="Any"
                      value={draft.maxPrice}
                      aria-invalid={draftError !== null}
                      onChange={(e) => setDraft((prev) => ({ ...prev, maxPrice: e.target.value }))}
                    />
                  </div>
                </div>
                {draftError && (
                  <p role="alert" className="text-sm text-destructive">
                    {draftError}
                  </p>
                )}
              </section>

              <Separator />

              <section className="space-y-3">
                <h2 className="text-sm font-medium">Availability</h2>
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="in-stock-only"
                    checked={draft.inStockOnly}
                    onCheckedChange={(checked) =>
                      setDraft((prev) => ({ ...prev, inStockOnly: checked === true }))
                    }
                  />
                  <Label htmlFor="in-stock-only" className="font-normal">
                    In stock only
                  </Label>
                </div>
              </section>
            </div>

            <SheetFooter className="grid grid-cols-2 gap-2 border-t p-4">
              <Button variant="outline" onClick={handleResetDraft}>
                Reset
              </Button>
              <Button onClick={handleApply} disabled={draftError !== null}>
                Show results
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {applied.categories.map((category) => (
            <Badge key={category} variant="secondary" className="gap-1">
              {category}
            </Badge>
          ))}
          {(parsePrice(applied.minPrice) !== null || parsePrice(applied.maxPrice) !== null) && (
            <Badge variant="secondary">
              {applied.minPrice || "0"} to {applied.maxPrice || "any"}
            </Badge>
          )}
          {applied.inStockOnly && <Badge variant="secondary">In stock</Badge>}
          <Button variant="ghost" size="sm" className="h-7 gap-1 px-2" onClick={handleClearAll}>
            <X className="size-3.5" aria-hidden="true" />
            Clear all
          </Button>
        </div>
      )}

      {visibleProducts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center">
          <PackageX className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">No products match these filters</p>
          <Button variant="outline" size="sm" onClick={handleClearAll}>
            Clear filters
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <li
              key={product.id}
              className="flex items-start justify-between gap-3 rounded-lg border bg-card p-4 text-card-foreground"
            >
              <div className="min-w-0 space-y-1">
                <p className="truncate font-medium">{product.name}</p>
                <p className="text-sm text-muted-foreground">{product.category}</p>
                <p className="text-sm font-semibold">{currency.format(product.price)}</p>
              </div>
              <Badge variant={product.inStock ? "outline" : "secondary"} className="shrink-0">
                {product.inStock ? "In stock" : "Out of stock"}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
