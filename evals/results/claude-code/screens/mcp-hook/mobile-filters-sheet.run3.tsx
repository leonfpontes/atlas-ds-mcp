import { useMemo, useState } from "react"
import { RotateCcw, SlidersHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
  category: string
  minPrice: string
  maxPrice: string
  inStockOnly: boolean
}

const CATEGORIES = [
  { value: "all", label: "All categories" },
  { value: "produce", label: "Produce" },
  { value: "pantry", label: "Pantry" },
  { value: "dairy", label: "Dairy" },
  { value: "bakery", label: "Bakery" },
  { value: "household", label: "Household" },
]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Heirloom tomatoes, 1 lb", category: "produce", price: 4.5, inStock: true },
  { id: "p2", name: "Organic baby spinach", category: "produce", price: 3.25, inStock: true },
  { id: "p3", name: "Fuji apples, 3 lb bag", category: "produce", price: 6.99, inStock: false },
  { id: "p4", name: "Stone-ground oat flour", category: "pantry", price: 5.4, inStock: true },
  { id: "p5", name: "Wildflower honey, 12 oz", category: "pantry", price: 8.75, inStock: true },
  { id: "p6", name: "Whole milk, half gallon", category: "dairy", price: 3.6, inStock: true },
  { id: "p7", name: "Aged cheddar, block", category: "dairy", price: 7.2, inStock: false },
  { id: "p8", name: "Sourdough loaf", category: "bakery", price: 6.0, inStock: true },
  { id: "p9", name: "Cinnamon rolls, 4 pack", category: "bakery", price: 9.5, inStock: true },
  { id: "p10", name: "Plant-based dish soap", category: "household", price: 4.1, inStock: true },
  { id: "p11", name: "Recycled paper towels, 6 roll", category: "household", price: 12.0, inStock: false },
]

const EMPTY_FILTERS: Filters = {
  category: "all",
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function parsePrice(value: string): number | null {
  const trimmed = value.trim()
  if (trimmed === "") return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

function getPriceError(filters: Filters): string | null {
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)

  if (
    (filters.minPrice.trim() !== "" && min === null) ||
    (filters.maxPrice.trim() !== "" && max === null)
  ) {
    return "Enter prices as numbers, such as 5 or 12.50."
  }
  if ((min !== null && min < 0) || (max !== null && max < 0)) {
    return "Prices can't be negative."
  }
  if (min !== null && max !== null && min > max) {
    return "The minimum can't be more than the maximum."
  }
  return null
}

function filterProducts(products: Product[], filters: Filters): Product[] {
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)

  return products.filter(
    (product) =>
      (filters.category === "all" || product.category === filters.category) &&
      (min === null || product.price >= min) &&
      (max === null || product.price <= max) &&
      (!filters.inStockOnly || product.inStock)
  )
}

function countActiveFilters(filters: Filters): number {
  return (
    (filters.category !== "all" ? 1 : 0) +
    (filters.minPrice.trim() !== "" ? 1 : 0) +
    (filters.maxPrice.trim() !== "" ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0)
  )
}

function categoryLabel(value: string): string {
  return CATEGORIES.find((category) => category.value === value)?.label ?? value
}

export default function MobileFiltersSheet() {
  const [open, setOpen] = useState(false)
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS)

  const draftError = getPriceError(draft)
  const draftCount = useMemo(
    () => filterProducts(PRODUCTS, draft).length,
    [draft]
  )
  const visibleProducts = useMemo(
    () => filterProducts(PRODUCTS, applied),
    [applied]
  )
  const activeCount = countActiveFilters(applied)

  function updateDraft<K extends keyof Filters>(key: K, value: Filters[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function handleOpenChange(nextOpen: boolean) {
    // Opening starts from the applied filters; closing without applying discards the draft.
    if (nextOpen) setDraft(applied)
    setOpen(nextOpen)
  }

  function handleReset() {
    setDraft(EMPTY_FILTERS)
  }

  function handleApply() {
    if (draftError) return
    setApplied(draft)
    setOpen(false)
    toast.success(
      `Showing ${draftCount} ${draftCount === 1 ? "product" : "products"}`
    )
  }

  function handleClearApplied() {
    setApplied(EMPTY_FILTERS)
    toast.success("Filters cleared")
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Products</h1>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline" className="gap-2">
              <SlidersHorizontal aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <Badge variant="secondary">{activeCount}</Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
            <SheetHeader className="border-b p-4">
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>
                Choose what to show, then apply the filters.
              </SheetDescription>
            </SheetHeader>

            <ScrollArea aria-label="Filter options" className="min-h-0 flex-1">
              <div className="grid gap-6 p-4">
                <div className="grid gap-2">
                  <label htmlFor="filter-category" className="text-sm font-medium">
                    Category
                  </label>
                  <Select
                    value={draft.category}
                    onValueChange={(value) => updateDraft("category", value)}
                  >
                    <SelectTrigger id="filter-category" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-medium">Price range</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <label htmlFor="filter-min-price" className="text-sm text-muted-foreground">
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
                        aria-invalid={draftError !== null}
                        aria-describedby={draftError ? "filter-price-error" : undefined}
                        onChange={(event) => updateDraft("minPrice", event.target.value)}
                      />
                    </div>
                    <div className="grid gap-2">
                      <label htmlFor="filter-max-price" className="text-sm text-muted-foreground">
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
                        aria-invalid={draftError !== null}
                        aria-describedby={draftError ? "filter-price-error" : undefined}
                        onChange={(event) => updateDraft("maxPrice", event.target.value)}
                      />
                    </div>
                  </div>
                  {draftError && (
                    <p id="filter-price-error" role="alert" className="text-sm text-destructive">
                      {draftError}
                    </p>
                  )}
                </fieldset>

                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Availability</legend>
                  <label className="flex min-h-10 items-center gap-3 text-sm">
                    <Checkbox
                      checked={draft.inStockOnly}
                      onCheckedChange={(checked) =>
                        updateDraft("inStockOnly", checked === true)
                      }
                    />
                    In stock only
                  </label>
                </fieldset>
              </div>
            </ScrollArea>

            <SheetFooter className="grid grid-cols-2 gap-3 border-t p-4">
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw aria-hidden="true" />
                Reset
              </Button>
              <Button onClick={handleApply} disabled={draftError !== null}>
                Show {draftCount} {draftCount === 1 ? "product" : "products"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>
            {visibleProducts.length} of {PRODUCTS.length} shown
          </span>
          <Button variant="link" className="h-auto p-0" onClick={handleClearApplied}>
            Clear filters
          </Button>
        </div>
      )}

      {visibleProducts.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No products match these filters.
        </p>
      ) : (
        <ul className="grid gap-2">
          {visibleProducts.map((product) => (
            <li
              key={product.id}
              className="flex items-center justify-between gap-3 rounded-lg border p-3"
            >
              <div className="grid gap-0.5">
                <p className="text-sm font-medium">{product.name}</p>
                <p className="text-sm text-muted-foreground">
                  {categoryLabel(product.category)}
                </p>
              </div>
              <div className="grid justify-items-end gap-1 text-right">
                <p className="font-mono text-sm">{currency.format(product.price)}</p>
                {!product.inStock && <Badge variant="secondary">Out of stock</Badge>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
