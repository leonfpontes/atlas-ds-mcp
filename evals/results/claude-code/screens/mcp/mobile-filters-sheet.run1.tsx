import { useId, useMemo, useState } from "react"
import { Check, SlidersHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

type Category = "produce" | "dairy" | "bakery" | "pantry"

type Product = {
  id: string
  name: string
  category: Category
  price: number
  inStock: boolean
}

type Filters = {
  categories: Category[]
  minPrice: string
  maxPrice: string
  inStockOnly: boolean
}

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "produce", label: "Produce" },
  { value: "dairy", label: "Dairy" },
  { value: "bakery", label: "Bakery" },
  { value: "pantry", label: "Pantry" },
]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Heirloom tomatoes, 500 g", category: "produce", price: 4.5, inStock: true },
  { id: "p2", name: "Free-range eggs, 12", category: "dairy", price: 5.25, inStock: true },
  { id: "p3", name: "Sourdough loaf", category: "bakery", price: 6, inStock: false },
  { id: "p4", name: "Rolled oats, 1 kg", category: "pantry", price: 3.2, inStock: true },
  { id: "p5", name: "Whole milk, 1 L", category: "dairy", price: 1.9, inStock: true },
  { id: "p6", name: "Baby spinach, 200 g", category: "produce", price: 2.75, inStock: false },
  { id: "p7", name: "Wildflower honey, 340 g", category: "pantry", price: 8.4, inStock: true },
  { id: "p8", name: "Cinnamon rolls, 4-pack", category: "bakery", price: 7.5, inStock: true },
]

const EMPTY_FILTERS: Filters = {
  categories: [],
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

const PRICE_FORMAT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function parsePrice(text: string): { value: number | undefined; valid: boolean } {
  const trimmed = text.trim()
  if (trimmed === "") return { value: undefined, valid: true }
  const value = Number(trimmed)
  return { value, valid: Number.isFinite(value) && value >= 0 }
}

function getPriceError(filters: Filters): string | null {
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)
  if (!min.valid || !max.valid) {
    return "Enter prices as numbers, zero or more."
  }
  if (min.value !== undefined && max.value !== undefined && min.value > max.value) {
    return "The minimum price is higher than the maximum."
  }
  return null
}

function applyFilters(products: Product[], filters: Filters): Product[] {
  const min = parsePrice(filters.minPrice).value
  const max = parsePrice(filters.maxPrice).value
  return products.filter(
    (product) =>
      (filters.categories.length === 0 || filters.categories.includes(product.category)) &&
      (min === undefined || product.price >= min) &&
      (max === undefined || product.price <= max) &&
      (!filters.inStockOnly || product.inStock),
  )
}

function countActiveFilters(filters: Filters): number {
  return (
    filters.categories.length +
    (filters.minPrice.trim() ? 1 : 0) +
    (filters.maxPrice.trim() ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0)
  )
}

export default function FernhillFiltersSheet() {
  const idPrefix = useId()
  const [open, setOpen] = useState(false)
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS)
  const [error, setError] = useState<string | null>(null)

  const results = useMemo(() => applyFilters(PRODUCTS, applied), [applied])
  const activeCount = countActiveFilters(applied)

  const minId = `${idPrefix}-min`
  const maxId = `${idPrefix}-max`
  const errorId = `${idPrefix}-error`

  function handleOpenChange(next: boolean) {
    if (next) {
      setDraft(applied)
      setError(null)
    }
    setOpen(next)
  }

  function handleCategoryChange(value: Category, checked: boolean) {
    setDraft((current) => ({
      ...current,
      categories: checked
        ? [...current.categories, value]
        : current.categories.filter((category) => category !== value),
    }))
  }

  function handleClearDraft() {
    setDraft(EMPTY_FILTERS)
    setError(null)
  }

  function handleApply() {
    const problem = getPriceError(draft)
    if (problem) {
      setError(problem)
      return
    }
    setApplied(draft)
    setError(null)
    setOpen(false)
    const count = applyFilters(PRODUCTS, draft).length
    toast.success(`${count} ${count === 1 ? "product" : "products"} shown`)
  }

  function handleClearApplied() {
    setApplied(EMPTY_FILTERS)
    setDraft(EMPTY_FILTERS)
    setError(null)
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col gap-4 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <div className="grid gap-0.5">
          <h1 className="text-xl font-semibold">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {results.length} of {PRODUCTS.length} products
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
                  {CATEGORIES.map((category) => {
                    const count = PRODUCTS.filter((product) => product.category === category.value).length
                    return (
                      <label
                        key={category.value}
                        className="flex min-h-11 items-center gap-3 text-sm"
                      >
                        <Checkbox
                          checked={draft.categories.includes(category.value)}
                          onCheckedChange={(checked) =>
                            handleCategoryChange(category.value, checked === true)
                          }
                        />
                        {category.label}
                        <span className="ml-auto font-mono text-[13px] text-muted-foreground">
                          {count}
                        </span>
                      </label>
                    )
                  })}
                </fieldset>

                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-medium">Price range (USD)</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label htmlFor={minId} className="text-sm">
                        Minimum
                      </label>
                      <Input
                        id={minId}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        placeholder="0.00"
                        value={draft.minPrice}
                        aria-invalid={error !== null}
                        aria-describedby={error ? errorId : undefined}
                        onChange={(event) =>
                          setDraft((current) => ({ ...current, minPrice: event.target.value }))
                        }
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <label htmlFor={maxId} className="text-sm">
                        Maximum
                      </label>
                      <Input
                        id={maxId}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        placeholder="Any"
                        value={draft.maxPrice}
                        aria-invalid={error !== null}
                        aria-describedby={error ? errorId : undefined}
                        onChange={(event) =>
                          setDraft((current) => ({ ...current, maxPrice: event.target.value }))
                        }
                      />
                    </div>
                  </div>
                  {error && (
                    <p id={errorId} className="text-sm text-destructive">
                      {error}
                    </p>
                  )}
                </fieldset>

                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Availability</legend>
                  <label className="flex min-h-11 items-center gap-3 text-sm">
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
              <Button variant="outline" onClick={handleClearDraft}>
                Clear all
              </Button>
              <Button onClick={handleApply}>Apply filters</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {activeCount > 0 && (
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-muted-foreground">
            {activeCount} {activeCount === 1 ? "filter" : "filters"} applied
          </span>
          <Button variant="link" className="h-auto p-0" onClick={handleClearApplied}>
            Clear filters
          </Button>
        </div>
      )}

      {results.length > 0 ? (
        <ul className="m-0 grid list-none gap-2 p-0">
          {results.map((product) => (
            <li
              key={product.id}
              className="flex items-center justify-between gap-3 rounded-md border p-3"
            >
              <div className="grid gap-0.5">
                <span className="text-sm font-medium">{product.name}</span>
                <span className="text-sm text-muted-foreground">
                  {CATEGORIES.find((category) => category.value === product.category)?.label}
                </span>
              </div>
              <div className="grid justify-items-end gap-1">
                <span className="font-mono text-sm">{PRICE_FORMAT.format(product.price)}</span>
                {product.inStock ? (
                  <Badge variant="success">
                    <Check aria-hidden="true" />
                    In stock
                  </Badge>
                ) : (
                  <Badge variant="secondary">Out of stock</Badge>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-start gap-3 rounded-md border border-dashed p-4">
          <p className="text-sm text-muted-foreground">No products match these filters.</p>
          <Button variant="outline" onClick={handleClearApplied}>
            Clear filters
          </Button>
        </div>
      )}
    </main>
  )
}
