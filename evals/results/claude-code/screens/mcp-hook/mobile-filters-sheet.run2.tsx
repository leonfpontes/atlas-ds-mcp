import { useState } from "react"
import { Check, SlidersHorizontal, X } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"

type Category = {
  value: string
  label: string
}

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

const ALL_CATEGORIES = "all"

const CATEGORIES: Category[] = [
  { value: ALL_CATEGORIES, label: "All categories" },
  { value: "pantry", label: "Pantry" },
  { value: "produce", label: "Produce" },
  { value: "bakery", label: "Bakery" },
  { value: "household", label: "Household" },
]

const PRODUCTS: Product[] = [
  { id: "p-1", name: "Organic whole milk, 1 L", category: "produce", price: 2.49, inStock: true },
  { id: "p-2", name: "Sourdough loaf", category: "bakery", price: 5.5, inStock: true },
  { id: "p-3", name: "Olive oil, extra virgin, 500 ml", category: "pantry", price: 9.75, inStock: false },
  { id: "p-4", name: "Hass avocados, pack of 2", category: "produce", price: 3.2, inStock: true },
  { id: "p-5", name: "Dish soap, lemon", category: "household", price: 2.1, inStock: true },
  { id: "p-6", name: "Basmati rice, 2 kg", category: "pantry", price: 6.4, inStock: false },
  { id: "p-7", name: "Cinnamon rolls, box of 4", category: "bakery", price: 7.85, inStock: true },
  { id: "p-8", name: "Recycled paper towels, 6 rolls", category: "household", price: 11.9, inStock: true },
]

const DEFAULT_FILTERS: Filters = {
  category: ALL_CATEGORIES,
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function parsePrice(value: string): number | null {
  if (value.trim() === "") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function filterProducts(products: Product[], filters: Filters): Product[] {
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)

  return products.filter(
    (product) =>
      (filters.category === ALL_CATEGORIES || product.category === filters.category) &&
      (min === null || product.price >= min) &&
      (max === null || product.price <= max) &&
      (!filters.inStockOnly || product.inStock)
  )
}

function countActiveFilters(filters: Filters): number {
  return [
    filters.category !== ALL_CATEGORIES,
    filters.minPrice.trim() !== "",
    filters.maxPrice.trim() !== "",
    filters.inStockOnly,
  ].filter(Boolean).length
}

function getPriceError(filters: Filters): string | null {
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)

  if (filters.minPrice.trim() !== "" && min === null) return "Enter a valid minimum price."
  if (filters.maxPrice.trim() !== "" && max === null) return "Enter a valid maximum price."
  if (min !== null && min < 0) return "Minimum price cannot be negative."
  if (max !== null && max < 0) return "Maximum price cannot be negative."
  if (min !== null && max !== null && min > max) {
    return "Minimum price is higher than maximum price."
  }
  return null
}

export default function MobileFiltersSheet() {
  const [open, setOpen] = useState(false)
  const [appliedFilters, setAppliedFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [draftFilters, setDraftFilters] = useState<Filters>(DEFAULT_FILTERS)

  const activeCount = countActiveFilters(appliedFilters)
  const visibleProducts = filterProducts(PRODUCTS, appliedFilters)
  const draftMatchCount = filterProducts(PRODUCTS, draftFilters).length
  const priceError = getPriceError(draftFilters)

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      // Start every visit from the applied filters, so closing without applying discards changes.
      setDraftFilters(appliedFilters)
    }
    setOpen(nextOpen)
  }

  function handleApply() {
    if (priceError) return
    const count = filterProducts(PRODUCTS, draftFilters).length
    setAppliedFilters(draftFilters)
    setOpen(false)
    toast.success(count === 1 ? "Showing 1 product" : `Showing ${count} products`)
  }

  function handleReset() {
    setDraftFilters(DEFAULT_FILTERS)
  }

  return (
    <div className="flex min-h-dvh flex-col gap-4 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Fernhill Market</h1>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline" className="gap-2">
              <SlidersHorizontal aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <Badge variant="secondary">
                  {activeCount} active
                </Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent
            side="right"
            className="flex w-full flex-col gap-0 p-0 sm:max-w-sm"
          >
            <SheetHeader className="border-b border-border p-4">
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>
                {draftMatchCount === 1
                  ? "1 product matches"
                  : `${draftMatchCount} products match`}
              </SheetDescription>
            </SheetHeader>

            <ScrollArea aria-label="Filter options" className="min-h-0 flex-1">
              <div className="grid gap-6 p-4">
                <div className="grid gap-2">
                  <label htmlFor="filter-category" className="text-sm font-medium">
                    Category
                  </label>
                  <Select
                    value={draftFilters.category}
                    onValueChange={(value) =>
                      setDraftFilters((current) => ({ ...current, category: value }))
                    }
                  >
                    <SelectTrigger id="filter-category" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {CATEGORIES.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-medium">Price range (USD)</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <label htmlFor="filter-min-price" className="text-sm text-muted-foreground">
                        Minimum
                      </label>
                      <Input
                        id="filter-min-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        placeholder="0.00"
                        value={draftFilters.minPrice}
                        aria-invalid={priceError !== null}
                        onChange={(event) =>
                          setDraftFilters((current) => ({
                            ...current,
                            minPrice: event.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <label htmlFor="filter-max-price" className="text-sm text-muted-foreground">
                        Maximum
                      </label>
                      <Input
                        id="filter-max-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        placeholder="No limit"
                        value={draftFilters.maxPrice}
                        aria-invalid={priceError !== null}
                        onChange={(event) =>
                          setDraftFilters((current) => ({
                            ...current,
                            maxPrice: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  {priceError && (
                    <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
                      <X aria-hidden="true" className="size-4 shrink-0" />
                      {priceError}
                    </p>
                  )}
                </fieldset>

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

            <SheetFooter className="grid grid-cols-2 gap-3 border-t border-border p-4">
              <Button variant="outline" onClick={handleReset}>
                Reset filters
              </Button>
              <Button onClick={handleApply} disabled={priceError !== null}>
                Show {draftMatchCount} {draftMatchCount === 1 ? "product" : "products"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      <main aria-label="Products" className="flex-1">
        {visibleProducts.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No products match these filters. Reset filters to see everything.
          </p>
        ) : (
          <ul className="grid gap-3">
            {visibleProducts.map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-3 rounded-md border border-border p-4"
              >
                <div className="grid gap-1">
                  <span className="text-sm font-medium">{product.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {CATEGORIES.find((category) => category.value === product.category)?.label}
                  </span>
                </div>
                <div className="grid justify-items-end gap-2">
                  <span className="font-mono text-sm">{currency.format(product.price)}</span>
                  {product.inStock ? (
                    <Badge variant="success">
                      <Check aria-hidden="true" />
                      In stock
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <X aria-hidden="true" />
                      Out of stock
                    </Badge>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <Toaster position="bottom-center" />
    </div>
  )
}
