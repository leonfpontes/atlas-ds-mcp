import { useMemo, useState } from "react"
import { CircleCheck, CircleX, SlidersHorizontal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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

type CategoryId = "bakery" | "dairy" | "household" | "pantry" | "produce"

type Product = {
  id: string
  name: string
  category: CategoryId
  priceCents: number
  inStock: boolean
}

type Filters = {
  categories: CategoryId[]
  priceRange: string
  inStockOnly: boolean
}

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "bakery", label: "Bakery" },
  { id: "dairy", label: "Dairy & eggs" },
  { id: "household", label: "Household" },
  { id: "pantry", label: "Pantry" },
  { id: "produce", label: "Produce" },
]

const PRICE_RANGES: { id: string; label: string; min: number; max: number }[] = [
  { id: "any", label: "Any price", min: 0, max: Number.POSITIVE_INFINITY },
  { id: "under-5", label: "Under $5", min: 0, max: 499 },
  { id: "5-10", label: "$5 to $9.99", min: 500, max: 999 },
  { id: "10-20", label: "$10 to $19.99", min: 1000, max: 1999 },
  { id: "over-20", label: "$20 and over", min: 2000, max: Number.POSITIVE_INFINITY },
]

const PRODUCTS: Product[] = [
  { id: "p-1001", name: "Sourdough loaf", category: "bakery", priceCents: 450, inStock: true },
  { id: "p-1002", name: "Butter croissants (4)", category: "bakery", priceCents: 520, inStock: false },
  { id: "p-1003", name: "Oat milk, 1 L", category: "dairy", priceCents: 325, inStock: true },
  { id: "p-1004", name: "Free-range eggs (12)", category: "dairy", priceCents: 580, inStock: true },
  { id: "p-1005", name: "Aged cheddar, 400 g", category: "dairy", priceCents: 675, inStock: true },
  { id: "p-1006", name: "Recycling bags (30)", category: "household", priceCents: 1200, inStock: true },
  { id: "p-1007", name: "Dish soap, 500 ml", category: "household", priceCents: 310, inStock: false },
  { id: "p-1008", name: "Basmati rice, 2 kg", category: "pantry", priceCents: 890, inStock: true },
  { id: "p-1009", name: "Extra virgin olive oil, 750 ml", category: "pantry", priceCents: 1450, inStock: true },
  { id: "p-1010", name: "Whole bean coffee, 1 kg", category: "pantry", priceCents: 2400, inStock: true },
  { id: "p-1011", name: "Organic bananas, 1 kg", category: "produce", priceCents: 240, inStock: true },
  { id: "p-1012", name: "Heirloom tomatoes, 500 g", category: "produce", priceCents: 399, inStock: false },
]

const DEFAULT_FILTERS: Filters = {
  categories: [],
  priceRange: "any",
  inStockOnly: false,
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function formatPrice(cents: number) {
  return currency.format(cents / 100)
}

function applyFilters(products: Product[], filters: Filters) {
  const range = PRICE_RANGES.find((r) => r.id === filters.priceRange) ?? PRICE_RANGES[0]
  return products.filter(
    (p) =>
      (filters.categories.length === 0 || filters.categories.includes(p.category)) &&
      p.priceCents >= range.min &&
      p.priceCents <= range.max &&
      (!filters.inStockOnly || p.inStock),
  )
}

function countActiveFilters(filters: Filters) {
  return (
    filters.categories.length +
    (filters.priceRange !== "any" ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0)
  )
}

export default function ProductListScreen() {
  const [applied, setApplied] = useState<Filters>(DEFAULT_FILTERS)
  const [draft, setDraft] = useState<Filters>(DEFAULT_FILTERS)
  const [open, setOpen] = useState(false)

  const results = useMemo(() => applyFilters(PRODUCTS, applied), [applied])
  const draftCount = useMemo(() => applyFilters(PRODUCTS, draft).length, [draft])
  const activeCount = countActiveFilters(applied)

  function handleOpenChange(next: boolean) {
    if (next) setDraft(applied)
    setOpen(next)
  }

  function toggleCategory(id: CategoryId, checked: boolean) {
    setDraft((d) => ({
      ...d,
      categories: checked
        ? [...d.categories, id]
        : d.categories.filter((c) => c !== id),
    }))
  }

  function applyDraft() {
    setApplied(draft)
    setOpen(false)
  }

  function resetDraft() {
    setDraft(DEFAULT_FILTERS)
  }

  function clearApplied() {
    setApplied(DEFAULT_FILTERS)
    setDraft(DEFAULT_FILTERS)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="grid gap-0.5">
          <h1 className="text-xl font-semibold text-foreground">Products</h1>
          <p aria-live="polite" className="text-sm text-muted-foreground">
            Showing {results.length} of {PRODUCTS.length}
          </p>
        </div>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline">
              <SlidersHorizontal />
              Filters
              {activeCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {activeCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-sm">
            <SheetHeader className="border-b p-4">
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>
                Narrow the list by category, price and stock.
              </SheetDescription>
            </SheetHeader>

            <ScrollArea className="min-h-0 flex-1">
              <div className="grid gap-6 p-4">
                <fieldset className="grid gap-1">
                  <legend className="mb-2 text-sm font-medium text-foreground">Category</legend>
                  {CATEGORIES.map((c) => (
                    <label
                      key={c.id}
                      className="flex min-h-10 items-center gap-3 text-sm text-foreground"
                    >
                      <Checkbox
                        checked={draft.categories.includes(c.id)}
                        onCheckedChange={(checked) => toggleCategory(c.id, checked === true)}
                      />
                      {c.label}
                    </label>
                  ))}
                </fieldset>

                <div className="grid gap-2">
                  <label htmlFor="price-range" className="text-sm font-medium text-foreground">
                    Price range
                  </label>
                  <Select
                    value={draft.priceRange}
                    onValueChange={(value) => setDraft((d) => ({ ...d, priceRange: value }))}
                  >
                    <SelectTrigger id="price-range" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRICE_RANGES.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <fieldset className="grid gap-1">
                  <legend className="mb-2 text-sm font-medium text-foreground">Availability</legend>
                  <label className="flex min-h-10 items-center gap-3 text-sm text-foreground">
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

            <SheetFooter className="flex-row gap-2 border-t p-4">
              <Button variant="outline" className="flex-1" onClick={resetDraft}>
                Reset filters
              </Button>
              <Button className="flex-1" onClick={applyDraft}>
                Show {draftCount} {draftCount === 1 ? "product" : "products"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {activeCount > 0 && (
        <div className="flex justify-end">
          <Button variant="link" onClick={clearApplied}>
            Clear all filters
          </Button>
        </div>
      )}

      {results.length === 0 ? (
        <Card>
          <CardContent className="grid justify-items-start gap-3 pt-6">
            <p className="text-sm text-muted-foreground">
              No products match these filters.
            </p>
            <Button variant="outline" onClick={clearApplied}>
              Clear filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((product) => (
            <li key={product.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">{product.name}</CardTitle>
                  <CardDescription>
                    {CATEGORIES.find((c) => c.id === product.category)?.label}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-3">
                  <span className="font-mono text-sm text-foreground">
                    {formatPrice(product.priceCents)}
                  </span>
                  {product.inStock ? (
                    <Badge variant="success">
                      <CircleCheck />
                      In stock
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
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
    </main>
  )
}
