import { useMemo, useState } from "react"
import { CircleCheck, CircleX, SlidersHorizontal } from "lucide-react"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const CATEGORIES = [
  { id: "pantry", label: "Pantry" },
  { id: "dairy", label: "Dairy" },
  { id: "bakery", label: "Bakery" },
  { id: "drinks", label: "Drinks" },
]

const PRODUCTS = [
  { id: 1, name: "Wildflower honey, 500 g", category: "pantry", price: 6.5, inStock: true },
  { id: 2, name: "Oat milk, 1 L", category: "dairy", price: 2.2, inStock: true },
  { id: 3, name: "Sourdough loaf", category: "bakery", price: 4.8, inStock: false },
  { id: 4, name: "Mature cheddar, 250 g", category: "dairy", price: 5.9, inStock: true },
  { id: 5, name: "Cold-pressed apple juice", category: "drinks", price: 3.4, inStock: true },
  { id: 6, name: "Rye crispbread", category: "bakery", price: 2.9, inStock: false },
  { id: 7, name: "Fernhill granola", category: "pantry", price: 4.25, inStock: true },
]

type Filters = {
  categories: string[]
  minPrice: string
  maxPrice: string
  inStockOnly: boolean
}

const EMPTY_FILTERS: Filters = {
  categories: [],
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
})

function parsePrice(value: string): number | undefined {
  if (value.trim() === "") return undefined
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

function countActive(filters: Filters): number {
  let count = filters.categories.length
  if (parsePrice(filters.minPrice) !== undefined || parsePrice(filters.maxPrice) !== undefined) {
    count += 1
  }
  if (filters.inStockOnly) count += 1
  return count
}

export default function ProductListPage() {
  const [open, setOpen] = useState(false)
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS)

  const draftMin = parsePrice(draft.minPrice)
  const draftMax = parsePrice(draft.maxPrice)
  const priceError =
    draftMin !== undefined && draftMax !== undefined && draftMin > draftMax
      ? "Minimum price must be lower than maximum price."
      : undefined

  const activeCount = countActive(applied)

  const visibleProducts = useMemo(() => {
    const min = parsePrice(applied.minPrice)
    const max = parsePrice(applied.maxPrice)
    return PRODUCTS.filter(
      (p) =>
        (applied.categories.length === 0 || applied.categories.includes(p.category)) &&
        (min === undefined || p.price >= min) &&
        (max === undefined || p.price <= max) &&
        (!applied.inStockOnly || p.inStock)
    )
  }, [applied])

  function handleOpenChange(next: boolean) {
    if (next) setDraft(applied)
    setOpen(next)
  }

  function toggleCategory(id: string, checked: boolean) {
    setDraft((d) => ({
      ...d,
      categories: checked
        ? [...d.categories, id]
        : d.categories.filter((c) => c !== id),
    }))
  }

  function applyFilters() {
    if (priceError) return
    setApplied(draft)
    setOpen(false)
    toast.success(
      `Showing ${countActive(draft) === 0 ? "all" : "filtered"} products`,
      { description: `${PRODUCTS.length} products in the catalogue.` }
    )
  }

  function clearDraft() {
    setDraft(EMPTY_FILTERS)
  }

  return (
    <main className="mx-auto grid min-h-svh w-full max-w-xl gap-4 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <div className="grid gap-0.5">
          <h1 className="text-xl font-semibold">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">
            {visibleProducts.length} of {PRODUCTS.length} products
          </p>
        </div>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline">
              <SlidersHorizontal />
              Filters
              {activeCount > 0 && (
                <Badge variant="info" aria-label={`${activeCount} filters active`}>
                  {activeCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-sm">
            <SheetHeader className="border-b border-border p-4">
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
                        onCheckedChange={(checked) =>
                          toggleCategory(category.id, checked === true)
                        }
                      />
                      {category.label}
                    </label>
                  ))}
                </fieldset>

                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-medium">Price range (£)</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label htmlFor="filter-min-price" className="text-sm">
                        Minimum
                      </label>
                      <Input
                        id="filter-min-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        placeholder="0.00"
                        value={draft.minPrice}
                        aria-invalid={priceError ? true : undefined}
                        aria-describedby={priceError ? "filter-price-error" : undefined}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, minPrice: e.target.value }))
                        }
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <label htmlFor="filter-max-price" className="text-sm">
                        Maximum
                      </label>
                      <Input
                        id="filter-max-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        placeholder="No limit"
                        value={draft.maxPrice}
                        aria-invalid={priceError ? true : undefined}
                        aria-describedby={priceError ? "filter-price-error" : undefined}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, maxPrice: e.target.value }))
                        }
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
                        setDraft((d) => ({ ...d, inStockOnly: checked === true }))
                      }
                    />
                    In stock only
                  </label>
                </fieldset>
              </div>
            </ScrollArea>

            <SheetFooter className="grid grid-cols-2 gap-3 border-t border-border p-4">
              <Button variant="outline" onClick={clearDraft}>
                Clear all
              </Button>
              <Button onClick={applyFilters} disabled={Boolean(priceError)}>
                Show products
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {visibleProducts.length === 0 ? (
        <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
          No products match these filters. Clear some filters to see more products.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead>Stock</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleProducts.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="whitespace-normal font-medium">{product.name}</TableCell>
                <TableCell className="text-right font-mono text-[13px]">
                  {currency.format(product.price)}
                </TableCell>
                <TableCell>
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
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </main>
  )
}
