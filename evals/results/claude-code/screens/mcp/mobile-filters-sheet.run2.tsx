import { useMemo, useState } from "react"
import { SlidersHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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

type PriceRange = {
  value: string
  label: string
  min: number
  max: number
}

type Filters = {
  categories: string[]
  priceRange: string
  inStockOnly: boolean
}

const CATEGORIES: { value: string; label: string }[] = [
  { value: "pantry", label: "Pantry" },
  { value: "produce", label: "Produce" },
  { value: "dairy", label: "Dairy" },
  { value: "bakery", label: "Bakery" },
  { value: "household", label: "Household" },
]

const PRICE_RANGES: PriceRange[] = [
  { value: "any", label: "Any price", min: 0, max: Number.POSITIVE_INFINITY },
  { value: "under-5", label: "Under $5", min: 0, max: 5 },
  { value: "5-10", label: "$5 to $10", min: 5, max: 10 },
  { value: "10-25", label: "$10 to $25", min: 10, max: 25 },
  { value: "over-25", label: "Over $25", min: 25, max: Number.POSITIVE_INFINITY },
]

const PRODUCTS: Product[] = [
  { id: "p-1", name: "Stone-ground oats, 1 kg", category: "pantry", price: 4.5, inStock: true },
  { id: "p-2", name: "Wildflower honey, 500 g", category: "pantry", price: 12.0, inStock: true },
  { id: "p-3", name: "Heirloom tomatoes", category: "produce", price: 6.25, inStock: false },
  { id: "p-4", name: "Baby spinach, 200 g", category: "produce", price: 3.1, inStock: true },
  { id: "p-5", name: "Whole milk, 2 L", category: "dairy", price: 3.8, inStock: true },
  { id: "p-6", name: "Aged cheddar, 250 g", category: "dairy", price: 8.4, inStock: true },
  { id: "p-7", name: "Sourdough loaf", category: "bakery", price: 5.6, inStock: false },
  { id: "p-8", name: "Dish soap, lemon", category: "household", price: 2.9, inStock: true },
  { id: "p-9", name: "Cast-iron skillet, 26 cm", category: "household", price: 42.0, inStock: true },
]

const DEFAULT_FILTERS: Filters = {
  categories: [],
  priceRange: "any",
  inStockOnly: false,
}

function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`
}

function countActiveFilters(filters: Filters): number {
  let count = filters.categories.length
  if (filters.priceRange !== "any") count += 1
  if (filters.inStockOnly) count += 1
  return count
}

function matchesFilters(product: Product, filters: Filters): boolean {
  const range = PRICE_RANGES.find((r) => r.value === filters.priceRange)
  const inCategory =
    filters.categories.length === 0 || filters.categories.includes(product.category)
  const inPrice =
    !range || (product.price >= range.min && product.price < range.max)
  const inStock = !filters.inStockOnly || product.inStock
  return inCategory && inPrice && inStock
}

export default function MobileFiltersSheet() {
  const [open, setOpen] = useState(false)
  const [appliedFilters, setAppliedFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [draftFilters, setDraftFilters] = useState<Filters>(DEFAULT_FILTERS)

  const visibleProducts = useMemo(
    () => PRODUCTS.filter((product) => matchesFilters(product, appliedFilters)),
    [appliedFilters],
  )

  const activeCount = countActiveFilters(appliedFilters)

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      // Start the panel from what is currently applied, so cancelling discards edits.
      setDraftFilters(appliedFilters)
    }
    setOpen(nextOpen)
  }

  function toggleCategory(value: string, checked: boolean) {
    setDraftFilters((current) => ({
      ...current,
      categories: checked
        ? [...current.categories.filter((c) => c !== value), value]
        : current.categories.filter((c) => c !== value),
    }))
  }

  function handleApply() {
    const nextCount = PRODUCTS.filter((product) =>
      matchesFilters(product, draftFilters),
    ).length
    setAppliedFilters(draftFilters)
    setOpen(false)
    toast.success(
      nextCount === 1 ? "Showing 1 product" : `Showing ${nextCount} products`,
    )
  }

  function handleReset() {
    setDraftFilters(DEFAULT_FILTERS)
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold">Products</h1>
          <p className="text-sm text-muted-foreground">
            {visibleProducts.length} of {PRODUCTS.length} products
          </p>
        </div>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline" className="gap-2">
              <SlidersHorizontal aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <Badge variant="info" className="ml-1">
                  {activeCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="flex w-full flex-col gap-4 sm:max-w-sm">
            <SheetHeader>
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>
                Choose what to show, then apply the filters.
              </SheetDescription>
            </SheetHeader>

            <ScrollArea aria-label="Filter options" className="h-[60vh] min-h-0 flex-1 pr-3">
              <div className="flex flex-col gap-6 pb-2">
                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Category</legend>
                  {CATEGORIES.map((category) => (
                    <label
                      key={category.value}
                      className="flex min-h-10 items-center gap-3 text-sm"
                    >
                      <Checkbox
                        checked={draftFilters.categories.includes(category.value)}
                        onCheckedChange={(checked) =>
                          toggleCategory(category.value, checked === true)
                        }
                      />
                      {category.label}
                    </label>
                  ))}
                </fieldset>

                <div className="flex flex-col gap-2">
                  <label htmlFor="filter-price-range" className="text-sm font-medium">
                    Price range
                  </label>
                  <Select
                    value={draftFilters.priceRange}
                    onValueChange={(value) =>
                      setDraftFilters((current) => ({ ...current, priceRange: value }))
                    }
                  >
                    <SelectTrigger id="filter-price-range" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRICE_RANGES.map((range) => (
                        <SelectItem key={range.value} value={range.value}>
                          {range.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Availability</legend>
                  <label className="flex min-h-10 items-center gap-3 text-sm">
                    <Checkbox
                      checked={draftFilters.inStockOnly}
                      onCheckedChange={(checked) =>
                        setDraftFilters((current) => ({
                          ...current,
                          inStockOnly: checked === true,
                        }))
                      }
                    />
                    In stock only
                  </label>
                </fieldset>
              </div>
            </ScrollArea>

            <SheetFooter className="flex-col gap-2 sm:flex-col">
              <Button onClick={handleApply} className="w-full">
                Show products
              </Button>
              <Button variant="ghost" onClick={handleReset} className="w-full">
                Clear all filters
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {visibleProducts.map((product) => (
          <li
            key={product.id}
            className="flex items-center justify-between gap-3 rounded-md border border-border bg-card p-3 text-card-foreground"
          >
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{product.name}</span>
              <span className="text-sm text-muted-foreground">
                {formatPrice(product.price)}
              </span>
            </div>
            {product.inStock ? (
              <Badge variant="success">In stock</Badge>
            ) : (
              <Badge variant="secondary">Out of stock</Badge>
            )}
          </li>
        ))}
        {visibleProducts.length === 0 && (
          <li className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No products match these filters.
          </li>
        )}
      </ul>
    </main>
  )
}
