import { useMemo, useState } from "react"
import { CircleCheck, CircleX, SlidersHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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

type Product = {
  id: string
  name: string
  sku: string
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

const CATEGORIES: { value: string; label: string }[] = [
  { value: "kitchen", label: "Kitchen" },
  { value: "pantry", label: "Pantry" },
  { value: "garden", label: "Garden" },
  { value: "outdoor", label: "Outdoor" },
]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Cast iron skillet, 26 cm", sku: "FH-1001", category: "kitchen", price: 48, inStock: true },
  { id: "p2", name: "Stoneware mixing bowl set", sku: "FH-1014", category: "kitchen", price: 36.5, inStock: true },
  { id: "p3", name: "Olive wood spoon", sku: "FH-2203", category: "kitchen", price: 14, inStock: false },
  { id: "p4", name: "Raw wildflower honey, 500 g", sku: "FH-3310", category: "pantry", price: 12.9, inStock: true },
  { id: "p5", name: "Stone-ground oat flour", sku: "FH-3322", category: "pantry", price: 6.4, inStock: true },
  { id: "p6", name: "Galvanised watering can", sku: "FH-4080", category: "garden", price: 22, inStock: true },
  { id: "p7", name: "Hand pruning shears", sku: "FH-4102", category: "garden", price: 31, inStock: false },
  { id: "p8", name: "Teak folding chair", sku: "FH-5007", category: "outdoor", price: 139, inStock: true },
  { id: "p9", name: "Enamel camping mug", sku: "FH-5016", category: "outdoor", price: 9.5, inStock: true },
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

function toNumber(value: string): number | null {
  if (value.trim() === "") return null
  const parsed = Number(value)
  return Number.isNaN(parsed) ? null : parsed
}

function getPriceError(filters: Filters): string | null {
  const min = toNumber(filters.minPrice)
  const max = toNumber(filters.maxPrice)
  if (min !== null && min < 0) return "Minimum price cannot be negative."
  if (max !== null && max < 0) return "Maximum price cannot be negative."
  if (min !== null && max !== null && min > max) {
    return "Minimum price must be lower than maximum price."
  }
  return null
}

function filterProducts(products: Product[], filters: Filters): Product[] {
  const min = toNumber(filters.minPrice)
  const max = toNumber(filters.maxPrice)
  return products.filter(
    (product) =>
      (filters.category === "all" || product.category === filters.category) &&
      (min === null || product.price >= min) &&
      (max === null || product.price <= max) &&
      (!filters.inStockOnly || product.inStock)
  )
}

function countActiveFilters(filters: Filters): number {
  let count = 0
  if (filters.category !== "all") count += 1
  if (filters.minPrice.trim() !== "" || filters.maxPrice.trim() !== "") count += 1
  if (filters.inStockOnly) count += 1
  return count
}

export default function ProductListPage() {
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const visibleProducts = useMemo(
    () => filterProducts(PRODUCTS, applied),
    [applied]
  )

  const draftCount = useMemo(
    () => filterProducts(PRODUCTS, draft).length,
    [draft]
  )

  const activeCount = countActiveFilters(applied)
  const draftError = getPriceError(draft)

  function handleOpenChange(open: boolean) {
    if (open) setDraft(applied)
    setFiltersOpen(open)
  }

  function handleApply() {
    if (draftError) return
    setApplied(draft)
    setFiltersOpen(false)
    const count = filterProducts(PRODUCTS, draft).length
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
    toast.success("Filters cleared")
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 bg-background px-4 py-6 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-xl font-semibold">Products</h1>
          <p
            className="text-sm text-muted-foreground"
            aria-live="polite"
          >
            {visibleProducts.length} of {PRODUCTS.length} products
          </p>
        </div>

        <Sheet open={filtersOpen} onOpenChange={handleOpenChange}>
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

          <SheetContent
            side="right"
            className="flex w-full flex-col gap-0 p-0 sm:max-w-sm"
          >
            <SheetHeader className="border-b border-border p-4">
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>
                Choose what to show, then apply.
              </SheetDescription>
            </SheetHeader>

            <ScrollArea
              aria-label="Product filters"
              className="min-h-0 flex-1"
            >
              <div className="grid gap-6 p-4">
                <div className="grid gap-2">
                  <label
                    htmlFor="filter-category"
                    className="text-sm font-medium"
                  >
                    Category
                  </label>
                  <Select
                    value={draft.category}
                    onValueChange={(value) =>
                      setDraft((current) => ({ ...current, category: value }))
                    }
                  >
                    <SelectTrigger id="filter-category" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All categories</SelectItem>
                      {CATEGORIES.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-medium">
                    Price range (USD)
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <label
                        htmlFor="filter-min-price"
                        className="text-sm text-muted-foreground"
                      >
                        Minimum
                      </label>
                      <Input
                        id="filter-min-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={1}
                        placeholder="0"
                        value={draft.minPrice}
                        aria-invalid={draftError !== null}
                        aria-describedby={
                          draftError ? "filter-price-error" : undefined
                        }
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            minPrice: event.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <label
                        htmlFor="filter-max-price"
                        className="text-sm text-muted-foreground"
                      >
                        Maximum
                      </label>
                      <Input
                        id="filter-max-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={1}
                        placeholder="Any"
                        value={draft.maxPrice}
                        aria-invalid={draftError !== null}
                        aria-describedby={
                          draftError ? "filter-price-error" : undefined
                        }
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            maxPrice: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  {draftError && (
                    <p
                      id="filter-price-error"
                      role="alert"
                      className="text-sm text-destructive"
                    >
                      {draftError}
                    </p>
                  )}
                </fieldset>

                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">
                    Availability
                  </legend>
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
            </ScrollArea>

            <SheetFooter className="grid grid-cols-2 gap-3 border-t border-border p-4">
              <Button
                variant="outline"
                className="min-h-11"
                onClick={handleReset}
              >
                Reset filters
              </Button>
              <Button
                className="min-h-11"
                onClick={handleApply}
                disabled={draftError !== null}
              >
                Show {draftCount} {draftCount === 1 ? "product" : "products"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {activeCount > 0 && (
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-muted-foreground">
            {activeCount} {activeCount === 1 ? "filter" : "filters"} applied
          </span>
          <Button
            variant="link"
            className="h-auto p-0"
            onClick={handleClearApplied}
          >
            Clear filters
          </Button>
        </div>
      )}

      {visibleProducts.length === 0 ? (
        <Card>
          <CardContent className="grid gap-3 p-6 text-center">
            <p className="font-medium">No products match these filters.</p>
            <p className="text-sm text-muted-foreground">
              Try a wider price range or turn off “In stock only”.
            </p>
            <div>
              <Button
                variant="outline"
                className="min-h-11"
                onClick={handleClearApplied}
              >
                Clear filters
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {visibleProducts.map((product) => (
            <li key={product.id}>
              <Card>
                <CardContent className="flex items-center justify-between gap-4 p-4">
                  <div className="grid min-w-0 gap-1">
                    <p className="truncate font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-mono text-[13px]">{product.sku}</span>
                      {" · "}
                      {CATEGORIES.find((c) => c.value === product.category)?.label}
                    </p>
                    {product.inStock ? (
                      <Badge variant="success" className="w-fit">
                        <CircleCheck aria-hidden="true" className="size-3.5" />
                        In stock
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="w-fit">
                        <CircleX aria-hidden="true" className="size-3.5" />
                        Out of stock
                      </Badge>
                    )}
                  </div>
                  <p className="shrink-0 font-mono text-base font-medium">
                    {currency.format(product.price)}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Toaster />
    </main>
  )
}
