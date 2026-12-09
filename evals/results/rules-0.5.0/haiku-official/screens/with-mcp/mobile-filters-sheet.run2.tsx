import { useState } from "react"
import { PackageOpen, SlidersHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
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

const PRODUCTS: Product[] = [
  { id: "p1", name: "Oak Cutting Board", category: "Kitchen", price: 38, inStock: true },
  { id: "p2", name: "Stoneware Mug Set", category: "Kitchen", price: 24, inStock: true },
  { id: "p3", name: "Linen Table Runner", category: "Home", price: 32, inStock: false },
  { id: "p4", name: "Beeswax Candle Trio", category: "Home", price: 18, inStock: true },
  { id: "p5", name: "Merino Throw Blanket", category: "Textiles", price: 96, inStock: true },
  { id: "p6", name: "Wool Felt Slippers", category: "Textiles", price: 55, inStock: false },
  { id: "p7", name: "Ceramic Herb Planter", category: "Garden", price: 22, inStock: true },
  { id: "p8", name: "Cedar Garden Trowel", category: "Garden", price: 15, inStock: true },
]

const CATEGORIES = Array.from(new Set(PRODUCTS.map((p) => p.category)))

const EMPTY_FILTERS: Filters = {
  categories: [],
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function matchesFilters(product: Product, filters: Filters): boolean {
  if (filters.categories.length > 0 && !filters.categories.includes(product.category)) {
    return false
  }
  if (filters.minPrice !== "" && product.price < Number(filters.minPrice)) {
    return false
  }
  if (filters.maxPrice !== "" && product.price > Number(filters.maxPrice)) {
    return false
  }
  if (filters.inStockOnly && !product.inStock) {
    return false
  }
  return true
}

function countActiveFilters(filters: Filters): number {
  let count = filters.categories.length
  if (filters.minPrice !== "" || filters.maxPrice !== "") count += 1
  if (filters.inStockOnly) count += 1
  return count
}

function toggleItem(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}

function productCountLabel(count: number): string {
  return count === 1 ? "1 product" : `${count} products`
}

export default function FernhillProductList() {
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS)
  const [open, setOpen] = useState(false)

  const priceError =
    draft.minPrice !== "" &&
    draft.maxPrice !== "" &&
    Number(draft.minPrice) > Number(draft.maxPrice)
      ? "Min price must be lower than max price."
      : null

  const visibleProducts = PRODUCTS.filter((p) => matchesFilters(p, applied))
  const draftMatchCount = PRODUCTS.filter((p) => matchesFilters(p, draft)).length
  const activeCount = countActiveFilters(applied)

  function handleOpenChange(next: boolean) {
    if (next) {
      setDraft(applied)
    }
    setOpen(next)
  }

  function applyFilters() {
    if (priceError) return
    setApplied(draft)
    setOpen(false)
    toast.success(`Showing ${productCountLabel(draftMatchCount)}`)
  }

  function clearAllFilters() {
    setApplied(EMPTY_FILTERS)
    setDraft(EMPTY_FILTERS)
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">{productCountLabel(visibleProducts.length)}</p>
        </div>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline">
              <SlidersHorizontal aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <Badge variant="info" aria-label={`${activeCount} filters active`}>
                  {activeCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="flex h-full w-full flex-col gap-0 p-0 sm:max-w-sm">
            <SheetHeader className="border-b border-border p-4">
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>Choose what to show, then apply.</SheetDescription>
            </SheetHeader>

            <ScrollArea className="min-h-0 flex-1" aria-label="Filter options">
              <div className="grid gap-6 p-4">
                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Category</legend>
                  {CATEGORIES.map((category) => {
                    const total = PRODUCTS.filter((p) => p.category === category).length
                    return (
                      <label
                        key={category}
                        className="flex min-h-11 items-center gap-3 text-sm"
                      >
                        <Checkbox
                          checked={draft.categories.includes(category)}
                          onCheckedChange={() =>
                            setDraft((d) => ({
                              ...d,
                              categories: toggleItem(d.categories, category),
                            }))
                          }
                        />
                        {category}
                        <span className="ml-auto font-mono text-[13px] text-muted-foreground">
                          {total}
                        </span>
                      </label>
                    )
                  })}
                </fieldset>

                <fieldset className="grid gap-3">
                  <legend className="mb-2 text-sm font-medium">Price range (USD)</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <label htmlFor="filter-min-price" className="text-sm">
                        Min price
                      </label>
                      <Input
                        id="filter-min-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder="0"
                        value={draft.minPrice}
                        aria-invalid={priceError ? true : undefined}
                        aria-describedby={priceError ? "filter-price-error" : undefined}
                        onChange={(e) => setDraft((d) => ({ ...d, minPrice: e.target.value }))}
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <label htmlFor="filter-max-price" className="text-sm">
                        Max price
                      </label>
                      <Input
                        id="filter-max-price"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder="No limit"
                        value={draft.maxPrice}
                        aria-invalid={priceError ? true : undefined}
                        aria-describedby={priceError ? "filter-price-error" : undefined}
                        onChange={(e) => setDraft((d) => ({ ...d, maxPrice: e.target.value }))}
                      />
                    </div>
                  </div>
                  {priceError && (
                    <p id="filter-price-error" className="text-sm text-destructive">
                      {priceError}
                    </p>
                  )}
                </fieldset>

                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Availability</legend>
                  <label className="flex min-h-11 items-center gap-3 text-sm">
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
              <Button
                variant="outline"
                onClick={() => setDraft(EMPTY_FILTERS)}
                disabled={countActiveFilters(draft) === 0}
              >
                Clear filters
              </Button>
              <Button onClick={applyFilters} disabled={priceError !== null}>
                Show {draftMatchCount} {draftMatchCount === 1 ? "product" : "products"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {visibleProducts.length > 0 ? (
        <ul className="m-0 grid list-none divide-y divide-border rounded-lg border border-border p-0">
          {visibleProducts.map((product) => (
            <li key={product.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{product.name}</p>
                <p className="text-sm text-muted-foreground">{product.category}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono text-sm">{priceFormatter.format(product.price)}</span>
                {product.inStock ? (
                  <Badge variant="success">In stock</Badge>
                ) : (
                  <Badge variant="outline">Out of stock</Badge>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid place-items-center gap-3 rounded-lg border border-dashed border-border p-8 text-center">
          <PackageOpen aria-hidden="true" className="size-6 text-muted-foreground" />
          <p className="text-sm font-medium">No products match these filters</p>
          <Button variant="outline" onClick={clearAllFilters}>
            Clear all filters
          </Button>
        </div>
      )}

      <Toaster position="bottom-center" />
    </main>
  )
}
