import { useMemo, useState } from "react"
import { CircleCheck, CircleX, SlidersHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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

type Filters = {
  category: string
  minPrice: string
  maxPrice: string
  inStockOnly: boolean
}

type Product = {
  id: string
  name: string
  category: string
  unit: string
  price: number
  inStock: boolean
}

const CATEGORIES = [
  { value: "all", label: "All categories" },
  { value: "pantry", label: "Pantry" },
  { value: "produce", label: "Produce" },
  { value: "dairy", label: "Dairy and eggs" },
  { value: "bakery", label: "Bakery" },
  { value: "household", label: "Household" },
]

const DEFAULT_FILTERS: Filters = {
  category: "all",
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

const PRODUCTS: Product[] = [
  {
    id: "p-1",
    name: "Stone-ground oat flour",
    category: "pantry",
    unit: "1 kg bag",
    price: 6.5,
    inStock: true,
  },
  {
    id: "p-2",
    name: "Wild clover honey",
    category: "pantry",
    unit: "500 g jar",
    price: 11.0,
    inStock: true,
  },
  {
    id: "p-3",
    name: "Heirloom tomatoes",
    category: "produce",
    unit: "per kg",
    price: 4.25,
    inStock: false,
  },
  {
    id: "p-4",
    name: "Fresh spinach",
    category: "produce",
    unit: "250 g bunch",
    price: 2.8,
    inStock: true,
  },
  {
    id: "p-5",
    name: "Pasture whole milk",
    category: "dairy",
    unit: "1 L bottle",
    price: 2.35,
    inStock: true,
  },
  {
    id: "p-6",
    name: "Free-range eggs",
    category: "dairy",
    unit: "dozen",
    price: 5.9,
    inStock: false,
  },
  {
    id: "p-7",
    name: "Sourdough loaf",
    category: "bakery",
    unit: "800 g loaf",
    price: 7.2,
    inStock: true,
  },
  {
    id: "p-8",
    name: "Plant-based dish soap",
    category: "household",
    unit: "500 ml bottle",
    price: 3.9,
    inStock: true,
  },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function parsePrice(value: string): number | null {
  if (value.trim() === "") return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function getPriceError(f: Filters): string | null {
  if (f.minPrice.trim() !== "" && parsePrice(f.minPrice) === null) {
    return "Enter a number for the minimum price."
  }
  if (f.maxPrice.trim() !== "" && parsePrice(f.maxPrice) === null) {
    return "Enter a number for the maximum price."
  }
  const min = parsePrice(f.minPrice)
  const max = parsePrice(f.maxPrice)
  if ((min !== null && min < 0) || (max !== null && max < 0)) {
    return "Enter prices of 0 or more."
  }
  if (min !== null && max !== null && min > max) {
    return "The minimum price is higher than the maximum."
  }
  return null
}

function filterProducts(products: Product[], f: Filters): Product[] {
  const min = parsePrice(f.minPrice)
  const max = parsePrice(f.maxPrice)
  return products.filter(
    (p) =>
      (f.category === "all" || p.category === f.category) &&
      (min === null || p.price >= min) &&
      (max === null || p.price <= max) &&
      (!f.inStockOnly || p.inStock)
  )
}

function countActiveFilters(f: Filters): number {
  return (
    (f.category !== "all" ? 1 : 0) +
    (f.minPrice.trim() !== "" || f.maxPrice.trim() !== "" ? 1 : 0) +
    (f.inStockOnly ? 1 : 0)
  )
}

export default function ProductListScreen() {
  const [applied, setApplied] = useState<Filters>(DEFAULT_FILTERS)
  const [draft, setDraft] = useState<Filters>(DEFAULT_FILTERS)
  const [sheetOpen, setSheetOpen] = useState(false)

  const draftError = getPriceError(draft)
  const draftCount = useMemo(
    () => filterProducts(PRODUCTS, draft).length,
    [draft]
  )
  const results = useMemo(
    () => filterProducts(PRODUCTS, applied),
    [applied]
  )
  const activeCount = countActiveFilters(applied)

  function handleOpenChange(open: boolean) {
    if (open) setDraft(applied)
    setSheetOpen(open)
  }

  function applyFilters() {
    if (draftError) return
    setApplied(draft)
    setSheetOpen(false)
    toast.success(
      `Showing ${draftCount} ${draftCount === 1 ? "product" : "products"}`
    )
  }

  function clearAllFilters() {
    setApplied(DEFAULT_FILTERS)
    setDraft(DEFAULT_FILTERS)
    toast("Filters cleared")
  }

  return (
    <main className="mx-auto grid min-h-svh w-full max-w-3xl content-start gap-6 bg-background p-4 text-foreground">
      <header className="grid gap-1">
        <p className="text-sm font-medium text-muted-foreground">
          Fernhill Market
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
      </header>

      <div className="flex items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          Showing {results.length} of {PRODUCTS.length} products
        </p>

        <div className="flex items-center gap-2">
          {activeCount > 0 && (
            <Button variant="ghost" onClick={clearAllFilters}>
              Clear all
            </Button>
          )}

          <Sheet open={sheetOpen} onOpenChange={handleOpenChange}>
            <SheetTrigger asChild>
              <Button variant="outline">
                <SlidersHorizontal />
                Filters
                {activeCount > 0 && (
                  <Badge variant="info" aria-label={`${activeCount} active`}>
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

              <ScrollArea aria-label="Filter options" className="min-h-0 flex-1">
                <div className="grid gap-6 p-4">
                  <div className="grid gap-2">
                    <label htmlFor="filter-category" className="text-sm font-medium">
                      Category
                    </label>
                    <Select
                      value={draft.category}
                      onValueChange={(category) =>
                        setDraft((d) => ({ ...d, category }))
                      }
                    >
                      <SelectTrigger id="filter-category" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        {CATEGORIES.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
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
                        <label htmlFor="filter-min-price" className="text-sm">
                          Minimum
                        </label>
                        <Input
                          id="filter-min-price"
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="0.01"
                          placeholder="Any"
                          value={draft.minPrice}
                          aria-invalid={draftError !== null}
                          aria-describedby={
                            draftError ? "filter-price-error" : undefined
                          }
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, minPrice: e.target.value }))
                          }
                        />
                      </div>
                      <div className="grid gap-2">
                        <label htmlFor="filter-max-price" className="text-sm">
                          Maximum
                        </label>
                        <Input
                          id="filter-max-price"
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="0.01"
                          placeholder="Any"
                          value={draft.maxPrice}
                          aria-invalid={draftError !== null}
                          aria-describedby={
                            draftError ? "filter-price-error" : undefined
                          }
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, maxPrice: e.target.value }))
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
                    <legend className="mb-2 text-sm font-medium">Availability</legend>
                    <label className="flex min-h-10 items-center gap-3 text-sm">
                      <Checkbox
                        checked={draft.inStockOnly}
                        onCheckedChange={(checked) =>
                          setDraft((d) => ({ ...d, inStockOnly: checked === true }))
                        }
                      />
                      In stock only
                    </label>
                  </fieldset>
                </div>
              </ScrollArea>

              <SheetFooter className="border-t border-border p-4 sm:flex-row">
                <Button
                  variant="outline"
                  className="sm:flex-1"
                  onClick={() => setDraft(DEFAULT_FILTERS)}
                >
                  Reset filters
                </Button>
                <Button
                  className="sm:flex-1"
                  onClick={applyFilters}
                  disabled={draftError !== null}
                >
                  Show {draftCount} {draftCount === 1 ? "product" : "products"}
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="grid justify-items-start gap-3 rounded-lg border border-border p-6">
          <p className="font-medium">No products match these filters.</p>
          <p className="text-sm text-muted-foreground">
            Try a wider price range or turn off the in stock filter.
          </p>
          <Button variant="outline" onClick={clearAllFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {results.map((product) => (
            <li key={product.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">{product.name}</CardTitle>
                  <CardDescription>
                    {CATEGORIES.find((c) => c.value === product.category)?.label}
                    {" · "}
                    {product.unit}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-3">
                  <span className="font-mono text-base font-medium">
                    {currency.format(product.price)}
                  </span>
                  {product.inStock ? (
                    <Badge variant="success">
                      <CircleCheck />
                      In stock
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <CircleX />
                      Out of stock
                    </Badge>
                  )}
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
