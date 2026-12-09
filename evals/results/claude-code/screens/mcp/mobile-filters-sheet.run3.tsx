import { useState } from "react"
import { SlidersHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"

type Category = {
  id: string
  label: string
  count: number
}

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

const CATEGORIES: Category[] = [
  { id: "pantry", label: "Pantry", count: 4 },
  { id: "produce", label: "Produce", count: 3 },
  { id: "dairy", label: "Dairy & eggs", count: 2 },
  { id: "bakery", label: "Bakery", count: 2 },
]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Stone-ground oats, 1 kg", category: "pantry", price: 4.5, inStock: true },
  { id: "p2", name: "Wildflower honey, 340 g", category: "pantry", price: 7.25, inStock: true },
  { id: "p3", name: "Heirloom tomatoes, 500 g", category: "produce", price: 3.9, inStock: false },
  { id: "p4", name: "Fresh basil bunch", category: "produce", price: 1.8, inStock: true },
  { id: "p5", name: "Free-range eggs, 12", category: "dairy", price: 5.6, inStock: true },
  { id: "p6", name: "Sourdough loaf", category: "bakery", price: 6.2, inStock: true },
  { id: "p7", name: "Olive oil, extra virgin 750 ml", category: "pantry", price: 12.9, inStock: false },
  { id: "p8", name: "Sheep's milk yogurt, 500 g", category: "dairy", price: 4.2, inStock: true },
  { id: "p9", name: "Rye crispbread", category: "bakery", price: 3.4, inStock: true },
  { id: "p10", name: "Seasonal apples, 1 kg", category: "produce", price: 2.95, inStock: true },
]

const EMPTY_FILTERS: Filters = {
  categories: [],
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

function validatePrices(filters: Filters): string | null {
  const { minPrice, maxPrice } = filters
  const min = minPrice === "" ? null : Number(minPrice)
  const max = maxPrice === "" ? null : Number(maxPrice)

  if ((min !== null && (Number.isNaN(min) || min < 0)) || (max !== null && (Number.isNaN(max) || max < 0))) {
    return "Enter a price of 0 or more."
  }
  if (min !== null && max !== null && min > max) {
    return "The minimum price must be lower than the maximum."
  }
  return null
}

function countActiveFilters(filters: Filters): number {
  return (
    filters.categories.length +
    (filters.minPrice !== "" ? 1 : 0) +
    (filters.maxPrice !== "" ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0)
  )
}

function applyFilters(products: Product[], filters: Filters): Product[] {
  const min = filters.minPrice === "" ? null : Number(filters.minPrice)
  const max = filters.maxPrice === "" ? null : Number(filters.maxPrice)

  return products.filter((product) => {
    if (filters.categories.length > 0 && !filters.categories.includes(product.category)) return false
    if (min !== null && product.price < min) return false
    if (max !== null && product.price > max) return false
    if (filters.inStockOnly && !product.inStock) return false
    return true
  })
}

export default function MobileFiltersSheet() {
  const [open, setOpen] = useState(false)
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS)
  const [priceError, setPriceError] = useState<string | null>(null)

  const visibleProducts = applyFilters(PRODUCTS, applied)
  const activeCount = countActiveFilters(applied)

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setDraft(applied)
      setPriceError(null)
    }
    setOpen(nextOpen)
  }

  function toggleCategory(id: string, checked: boolean) {
    setDraft((current) => ({
      ...current,
      categories: checked
        ? [...current.categories, id]
        : current.categories.filter((categoryId) => categoryId !== id),
    }))
  }

  function updatePrice(field: "minPrice" | "maxPrice", value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
    setPriceError(null)
  }

  function handleReset() {
    setDraft(EMPTY_FILTERS)
    setPriceError(null)
  }

  function handleApply() {
    const error = validatePrices(draft)
    if (error) {
      setPriceError(error)
      return
    }
    setApplied(draft)
    setOpen(false)
    toast.success("Filters applied")
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Products</h1>
          <p className="text-sm text-muted-foreground">
            {visibleProducts.length} of {PRODUCTS.length} products
          </p>
        </div>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline" className="min-h-11 gap-2">
              <SlidersHorizontal aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <Badge variant="secondary" aria-label={`${activeCount} filters active`}>
                  {activeCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-sm">
            <SheetHeader className="border-b p-4">
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>Choose what to show, then apply.</SheetDescription>
            </SheetHeader>

            <ScrollArea aria-label="Filter options" className="min-h-0 flex-1">
              <div className="grid gap-6 p-4">
                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Category</legend>
                  {CATEGORIES.map((category) => (
                    <label
                      key={category.id}
                      className="flex min-h-10 items-center gap-3 text-sm"
                    >
                      <Checkbox
                        checked={draft.categories.includes(category.id)}
                        onCheckedChange={(checked) => toggleCategory(category.id, checked === true)}
                      />
                      {category.label}
                      <span className="ml-auto font-mono text-[13px] text-muted-foreground">
                        {category.count}
                      </span>
                    </label>
                  ))}
                </fieldset>

                <fieldset className="grid gap-3">
                  <legend className="mb-2 text-sm font-medium">Price range</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label htmlFor="filter-min-price" className="text-sm">
                        Minimum ($)
                      </label>
                      <Input
                        id="filter-min-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        placeholder="0.00"
                        value={draft.minPrice}
                        aria-invalid={priceError !== null}
                        aria-describedby={priceError ? "filter-price-error" : undefined}
                        onChange={(event) => updatePrice("minPrice", event.target.value)}
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <label htmlFor="filter-max-price" className="text-sm">
                        Maximum ($)
                      </label>
                      <Input
                        id="filter-max-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        placeholder="No limit"
                        value={draft.maxPrice}
                        aria-invalid={priceError !== null}
                        aria-describedby={priceError ? "filter-price-error" : undefined}
                        onChange={(event) => updatePrice("maxPrice", event.target.value)}
                      />
                    </div>
                  </div>
                  {priceError && (
                    <p id="filter-price-error" role="alert" className="text-sm text-destructive">
                      {priceError}
                    </p>
                  )}
                </fieldset>

                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Availability</legend>
                  <label className="flex min-h-10 items-center gap-3 text-sm">
                    <Checkbox
                      checked={draft.inStockOnly}
                      onCheckedChange={(checked) =>
                        setDraft((current) => ({ ...current, inStockOnly: checked === true }))
                      }
                    />
                    In stock only
                  </label>
                </fieldset>
              </div>
            </ScrollArea>

            <SheetFooter className="grid grid-cols-2 gap-3 border-t p-4">
              <Button variant="outline" className="min-h-11" onClick={handleReset}>
                Reset
              </Button>
              <Button className="min-h-11" onClick={handleApply}>
                Show products
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{activeCount} active</span>
          <Button
            variant="link"
            className="h-auto p-0"
            onClick={() => {
              setApplied(EMPTY_FILTERS)
              setDraft(EMPTY_FILTERS)
            }}
          >
            Clear all
          </Button>
        </div>
      )}

      {visibleProducts.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No products match these filters.
        </p>
      ) : (
        <ul className="grid list-none gap-3 p-0">
          {visibleProducts.map((product) => (
            <li
              key={product.id}
              className="flex items-center justify-between gap-3 rounded-md border bg-card p-4 text-card-foreground"
            >
              <div className="grid gap-1">
                <span className="text-sm font-medium">{product.name}</span>
                <span className="text-sm text-muted-foreground">${product.price.toFixed(2)}</span>
              </div>
              {product.inStock ? (
                <Badge variant="success">In stock</Badge>
              ) : (
                <Badge variant="secondary">Out of stock</Badge>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
