import { useMemo, useState } from "react"
import { CircleCheck, CircleX, SlidersHorizontal } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"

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

// Example data only. Replace with the product list from the store API.
const PRODUCTS: Product[] = [
  { id: "p1", name: "Stoneware mug", category: "Kitchen", price: 18, inStock: true },
  { id: "p2", name: "Cast iron skillet", category: "Kitchen", price: 46, inStock: false },
  { id: "p3", name: "Linen tea towel set", category: "Kitchen", price: 22, inStock: true },
  { id: "p4", name: "Beeswax candle", category: "Home", price: 12, inStock: true },
  { id: "p5", name: "Wool throw blanket", category: "Home", price: 85, inStock: true },
  { id: "p6", name: "Ceramic planter", category: "Garden", price: 28, inStock: false },
  { id: "p7", name: "Hand pruners", category: "Garden", price: 34, inStock: true },
  { id: "p8", name: "Organic seed packet", category: "Garden", price: 4, inStock: true },
]

const CATEGORIES = ["Kitchen", "Home", "Garden"]

const EMPTY_FILTERS: Filters = {
  categories: [],
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function parsePrice(value: string): number | null {
  if (value.trim() === "") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : NaN
}

function applyFilters(products: Product[], filters: Filters): Product[] {
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)

  return products.filter((product) => {
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(product.category)
    ) {
      return false
    }
    if (min !== null && !Number.isNaN(min) && product.price < min) return false
    if (max !== null && !Number.isNaN(max) && product.price > max) return false
    if (filters.inStockOnly && !product.inStock) return false
    return true
  })
}

function countFilters(filters: Filters): number {
  let count = filters.categories.length
  if (filters.minPrice.trim() !== "") count += 1
  if (filters.maxPrice.trim() !== "") count += 1
  if (filters.inStockOnly) count += 1
  return count
}

export default function MobileFiltersSheet() {
  const [open, setOpen] = useState(false)
  // Draft is what the panel edits; applied is what the list shows.
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS)
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)

  const minPrice = parsePrice(draft.minPrice)
  const maxPrice = parsePrice(draft.maxPrice)

  const priceError =
    (minPrice !== null && Number.isNaN(minPrice)) ||
    (maxPrice !== null && Number.isNaN(maxPrice))
      ? "Enter a price of 0 or more."
      : minPrice !== null &&
          maxPrice !== null &&
          !Number.isNaN(minPrice) &&
          !Number.isNaN(maxPrice) &&
          minPrice > maxPrice
        ? "Minimum price is higher than maximum price."
        : null

  const visibleProducts = useMemo(
    () => applyFilters(PRODUCTS, applied),
    [applied]
  )

  const activeCount = countFilters(applied)

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const category of CATEGORIES) {
      counts[category] = PRODUCTS.filter((p) => p.category === category).length
    }
    return counts
  }, [])

  function toggleCategory(category: string, checked: boolean) {
    setDraft((current) => ({
      ...current,
      categories: checked
        ? [...current.categories, category]
        : current.categories.filter((c) => c !== category),
    }))
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    // Closing without applying discards the draft.
    if (!next) setDraft(applied)
  }

  function handleApply() {
    if (priceError) return
    setApplied(draft)
    setOpen(false)
    const count = applyFilters(PRODUCTS, draft).length
    toast.success(
      count === 1 ? "Showing 1 product" : `Showing ${count} products`
    )
  }

  function handleReset() {
    setDraft(EMPTY_FILTERS)
  }

  function handleClearApplied() {
    setApplied(EMPTY_FILTERS)
    setDraft(EMPTY_FILTERS)
    toast("Filters cleared")
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Products</h1>
          <p className="text-sm text-muted-foreground">
            {visibleProducts.length} of {PRODUCTS.length} shown
          </p>
        </div>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline" className="min-h-11 gap-2">
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              Filters
              {activeCount > 0 && (
                <Badge variant="info" className="ml-1">
                  {activeCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-sm">
            <SheetHeader className="border-b border-border p-4">
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>
                Choose what to show, then apply.
              </SheetDescription>
            </SheetHeader>

            <div className="min-h-0 flex-1">
              <div className="flex h-full flex-col gap-6 overflow-y-auto p-4">
                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Category</legend>
                  {CATEGORIES.map((category) => (
                    <label
                      key={category}
                      className="flex min-h-10 items-center gap-3 text-sm"
                    >
                      <Checkbox
                        checked={draft.categories.includes(category)}
                        onCheckedChange={(checked) =>
                          toggleCategory(category, checked === true)
                        }
                      />
                      {category}
                      <span className="ml-auto font-mono text-[13px] text-muted-foreground">
                        {categoryCounts[category]}
                      </span>
                    </label>
                  ))}
                </fieldset>

                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-medium">Price range (USD)</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label htmlFor="filter-min-price" className="text-sm text-muted-foreground">
                        Minimum
                      </label>
                      <Input
                        id="filter-min-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="1"
                        placeholder="0"
                        value={draft.minPrice}
                        aria-invalid={priceError !== null}
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            minPrice: event.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <label htmlFor="filter-max-price" className="text-sm text-muted-foreground">
                        Maximum
                      </label>
                      <Input
                        id="filter-max-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="1"
                        placeholder="Any"
                        value={draft.maxPrice}
                        aria-invalid={priceError !== null}
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            maxPrice: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  {priceError && (
                    <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
                      <CircleX aria-hidden="true" className="size-4 shrink-0" />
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
                        setDraft((current) => ({
                          ...current,
                          inStockOnly: checked === true,
                        }))
                      }
                    />
                    In stock only
                  </label>
                </fieldset>
              </div>
            </div>

            <SheetFooter className="grid grid-cols-2 gap-3 border-t border-border p-4">
              <Button variant="outline" onClick={handleReset}>
                Reset
              </Button>
              <Button onClick={handleApply} disabled={priceError !== null}>
                Show results
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            {activeCount} {activeCount === 1 ? "filter" : "filters"} on
          </Badge>
          <Button variant="link" size="default" className="h-auto p-0" onClick={handleClearApplied}>
            Clear all
          </Button>
        </div>
      )}

      {visibleProducts.length === 0 ? (
        <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
          No products match these filters. Try changing or resetting them.
        </p>
      ) : (
        <ul className="grid list-none gap-2 p-0">
          {visibleProducts.map((product) => (
            <li
              key={product.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div className="grid gap-0.5">
                <span className="text-sm font-medium">{product.name}</span>
                <span className="text-sm text-muted-foreground">{product.category}</span>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-sm font-medium">{currency.format(product.price)}</span>
                {product.inStock ? (
                  <Badge variant="success" className="gap-1">
                    <CircleCheck aria-hidden="true" className="size-3.5" />
                    In stock
                  </Badge>
                ) : (
                  <Badge variant="outline" className="gap-1 text-muted-foreground">
                    <CircleX aria-hidden="true" className="size-3.5" />
                    Out of stock
                  </Badge>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Toaster />
    </div>
  )
}
