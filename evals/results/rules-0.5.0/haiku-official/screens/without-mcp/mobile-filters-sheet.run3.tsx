import { useMemo, useState } from "react"
import { Package, SlidersHorizontal, X } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

type Category = "Produce" | "Pantry" | "Bakery" | "Dairy" | "Household"

type Product = {
  id: string
  name: string
  category: Category
  price: number
  inStock: boolean
}

type Filters = {
  categories: Category[]
  priceRange: [number, number]
  inStockOnly: boolean
}

const CATEGORIES: Category[] = ["Produce", "Pantry", "Bakery", "Dairy", "Household"]
const PRICE_MIN = 0
const PRICE_MAX = 50
const PRICE_STEP = 1
const DEFAULT_FILTERS: Filters = {
  categories: [],
  priceRange: [PRICE_MIN, PRICE_MAX],
  inStockOnly: false,
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Organic Gala Apples", category: "Produce", price: 4.5, inStock: true },
  { id: "p2", name: "Baby Spinach, 5 oz", category: "Produce", price: 3.25, inStock: true },
  { id: "p3", name: "Heirloom Tomatoes", category: "Produce", price: 6.0, inStock: false },
  { id: "p4", name: "Stone-Ground Oat Flour", category: "Pantry", price: 7.75, inStock: true },
  { id: "p5", name: "Wildflower Honey", category: "Pantry", price: 11.5, inStock: true },
  { id: "p6", name: "Sourdough Loaf", category: "Bakery", price: 8.0, inStock: true },
  { id: "p7", name: "Cinnamon Rolls (4-pack)", category: "Bakery", price: 9.25, inStock: false },
  { id: "p8", name: "Whole Milk, 1 gal", category: "Dairy", price: 5.4, inStock: true },
  { id: "p9", name: "Aged Cheddar Block", category: "Dairy", price: 12.99, inStock: true },
  { id: "p10", name: "Plant-Based Paper Towels", category: "Household", price: 18.5, inStock: true },
  { id: "p11", name: "Dish Soap, Lemon", category: "Household", price: 3.8, inStock: false },
  { id: "p12", name: "Extra Virgin Olive Oil", category: "Pantry", price: 24.0, inStock: true },
]

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function countActiveFilters(filters: Filters) {
  let count = filters.categories.length
  if (filters.priceRange[0] !== PRICE_MIN || filters.priceRange[1] !== PRICE_MAX) count += 1
  if (filters.inStockOnly) count += 1
  return count
}

type FilterFormProps = {
  draft: Filters
  onChange: (next: Filters) => void
}

function FilterForm({ draft, onChange }: FilterFormProps) {
  const toggleCategory = (category: Category, checked: boolean) => {
    onChange({
      ...draft,
      categories: checked
        ? [...draft.categories, category]
        : draft.categories.filter((c) => c !== category),
    })
  }

  return (
    <div className="flex flex-col gap-6 px-4">
      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-foreground">Category</h3>
        <div className="flex flex-col gap-3">
          {CATEGORIES.map((category) => {
            const id = `filter-category-${category}`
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

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Price range</h3>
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
            onChange({ ...draft, priceRange: [value[0], value[1]] as [number, number] })
          }
          aria-label="Price range"
        />
      </section>

      <Separator />

      <section className="flex items-center justify-between gap-4">
        <Label htmlFor="filter-in-stock" className="flex flex-col items-start gap-0.5">
          <span className="text-sm font-semibold text-foreground">In stock only</span>
          <span className="text-xs font-normal text-muted-foreground">
            Hide items that are sold out
          </span>
        </Label>
        <Switch
          id="filter-in-stock"
          checked={draft.inStockOnly}
          onCheckedChange={(checked) => onChange({ ...draft, inStockOnly: checked })}
        />
      </section>
    </div>
  )
}

export default function ProductListScreen() {
  const [applied, setApplied] = useState<Filters>(DEFAULT_FILTERS)
  const [draft, setDraft] = useState<Filters>(DEFAULT_FILTERS)
  const [open, setOpen] = useState(false)

  const activeCount = countActiveFilters(applied)

  const visibleProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      if (applied.categories.length > 0 && !applied.categories.includes(product.category)) {
        return false
      }
      if (product.price < applied.priceRange[0] || product.price > applied.priceRange[1]) {
        return false
      }
      if (applied.inStockOnly && !product.inStock) return false
      return true
    })
  }, [applied])

  const handleOpenChange = (next: boolean) => {
    if (next) setDraft(applied)
    setOpen(next)
  }

  const handleApply = () => {
    setApplied(draft)
    setOpen(false)
    toast.success(
      `Showing ${PRODUCTS.filter((p) => matchesFilters(p, draft)).length} products`
    )
  }

  const handleReset = () => {
    setDraft(DEFAULT_FILTERS)
  }

  const handleClearApplied = () => {
    setApplied(DEFAULT_FILTERS)
    setDraft(DEFAULT_FILTERS)
    toast("Filters cleared")
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b bg-background px-4 py-3">
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold">Fernhill Market</h1>
          <p className="text-xs text-muted-foreground">
            {visibleProducts.length} of {PRODUCTS.length} products
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handleOpenChange(true)}
          aria-label={
            activeCount > 0 ? `Filters, ${activeCount} active` : "Filters"
          }
        >
          <SlidersHorizontal className="size-4" />
          Filters
          {activeCount > 0 && (
            <Badge variant="secondary" className="ml-1 px-1.5 tabular-nums">
              {activeCount}
            </Badge>
          )}
        </Button>
      </header>

      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-4 pt-3">
          {applied.categories.map((category) => (
            <Badge key={category} variant="outline" className="gap-1">
              {category}
            </Badge>
          ))}
          {(applied.priceRange[0] !== PRICE_MIN || applied.priceRange[1] !== PRICE_MAX) && (
            <Badge variant="outline">
              {currency.format(applied.priceRange[0])}–{currency.format(applied.priceRange[1])}
            </Badge>
          )}
          {applied.inStockOnly && <Badge variant="outline">In stock</Badge>}
          <Button
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-xs"
            onClick={handleClearApplied}
          >
            <X className="size-3" />
            Clear
          </Button>
        </div>
      )}

      <main className="flex-1 p-4">
        {visibleProducts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Package className="size-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No products match these filters.
            </p>
            <Button variant="outline" size="sm" onClick={handleClearApplied}>
              Clear filters
            </Button>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3">
            {visibleProducts.map((product) => (
              <li
                key={product.id}
                className="flex flex-col overflow-hidden rounded-lg border bg-card"
              >
                <div className="flex aspect-square items-center justify-center bg-muted">
                  <Package className="size-8 text-muted-foreground" />
                </div>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <p className="line-clamp-2 text-sm font-medium">{product.name}</p>
                  <p className="text-xs text-muted-foreground">{product.category}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="text-sm font-semibold tabular-nums">
                      {currency.format(product.price)}
                    </span>
                    {!product.inStock && (
                      <Badge variant="secondary" className="text-[10px]">
                        Sold out
                      </Badge>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-sm">
          <SheetHeader className="border-b p-4 text-left">
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Narrow down the products you see.</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto py-4">
            <FilterForm draft={draft} onChange={setDraft} />
          </div>

          <SheetFooter className="flex-row gap-2 border-t p-4">
            <Button variant="outline" className="flex-1" onClick={handleReset}>
              Reset
            </Button>
            <Button className="flex-1" onClick={handleApply}>
              Show {PRODUCTS.filter((p) => matchesFilters(p, draft)).length} products
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function matchesFilters(product: Product, filters: Filters) {
  if (filters.categories.length > 0 && !filters.categories.includes(product.category)) {
    return false
  }
  if (product.price < filters.priceRange[0] || product.price > filters.priceRange[1]) {
    return false
  }
  if (filters.inStockOnly && !product.inStock) return false
  return true
}
