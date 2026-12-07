import { useMemo, useState } from "react"
import { CircleCheck, CircleX, SlidersHorizontal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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

const CATEGORIES = ["Pantry", "Produce", "Dairy", "Bakery", "Household"]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Stone-ground oat flour", category: "Pantry", price: 4.5, inStock: true },
  { id: "p2", name: "Wildflower honey, 340 g", category: "Pantry", price: 7.9, inStock: true },
  { id: "p3", name: "Heirloom tomatoes", category: "Produce", price: 3.2, inStock: false },
  { id: "p4", name: "Baby spinach, 200 g", category: "Produce", price: 2.6, inStock: true },
  { id: "p5", name: "Whole milk, 1 L", category: "Dairy", price: 1.8, inStock: true },
  { id: "p6", name: "Aged cheddar, 250 g", category: "Dairy", price: 6.4, inStock: false },
  { id: "p7", name: "Sourdough loaf", category: "Bakery", price: 5.5, inStock: true },
  { id: "p8", name: "Cinnamon rolls, pack of 4", category: "Bakery", price: 8.9, inStock: true },
  { id: "p9", name: "Plant-based dish soap", category: "Household", price: 3.75, inStock: true },
  { id: "p10", name: "Recycled paper towels", category: "Household", price: 12.0, inStock: false },
]

const DEFAULT_FILTERS: Filters = {
  category: "all",
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
}

const formatPrice = (value: number) => `$${value.toFixed(2)}`

export default function ProductsPage() {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Filters>(DEFAULT_FILTERS)
  const [applied, setApplied] = useState<Filters>(DEFAULT_FILTERS)

  const activeCount =
    (applied.category !== "all" ? 1 : 0) +
    (applied.minPrice !== "" || applied.maxPrice !== "" ? 1 : 0) +
    (applied.inStockOnly ? 1 : 0)

  const visible = useMemo(() => {
    const min = applied.minPrice === "" ? 0 : Number(applied.minPrice)
    const max = applied.maxPrice === "" ? Number.POSITIVE_INFINITY : Number(applied.maxPrice)
    return PRODUCTS.filter((product) => {
      if (applied.category !== "all" && product.category !== applied.category) return false
      if (product.price < min || product.price > max) return false
      if (applied.inStockOnly && !product.inStock) return false
      return true
    })
  }, [applied])

  const handleOpenChange = (next: boolean) => {
    if (next) setDraft(applied)
    setOpen(next)
  }

  const handleApply = () => {
    setApplied(draft)
    setOpen(false)
  }

  const handleReset = () => {
    setDraft(DEFAULT_FILTERS)
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background p-4 text-foreground">
      <header className="flex items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-xl font-semibold">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {visible.length} of {PRODUCTS.length} products
          </p>
        </div>

        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline" className="gap-2">
              <SlidersHorizontal aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <Badge variant="secondary">{activeCount} active</Badge>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="flex w-full flex-col gap-4 sm:max-w-sm">
            <SheetHeader>
              <SheetTitle>Filter products</SheetTitle>
              <SheetDescription>Narrow the list by category, price and stock.</SheetDescription>
            </SheetHeader>

            <ScrollArea aria-label="Product filters" className="min-h-0 flex-1 px-4">
              <div className="grid gap-6 pb-4">
                <div className="grid gap-2">
                  <label htmlFor="filter-category" className="text-sm font-medium">
                    Category
                  </label>
                  <Select
                    value={draft.category}
                    onValueChange={(value) => setDraft({ ...draft, category: value })}
                  >
                    <SelectTrigger id="filter-category" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All categories</SelectItem>
                      {CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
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
                        value={draft.minPrice}
                        onChange={(event) => setDraft({ ...draft, minPrice: event.target.value })}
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
                        value={draft.maxPrice}
                        onChange={(event) => setDraft({ ...draft, maxPrice: event.target.value })}
                      />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium">Availability</legend>
                  <label className="flex min-h-10 items-center gap-3 text-sm">
                    <Checkbox
                      checked={draft.inStockOnly}
                      onCheckedChange={(checked) =>
                        setDraft({ ...draft, inStockOnly: checked === true })
                      }
                    />
                    In stock only
                  </label>
                </fieldset>
              </div>
            </ScrollArea>

            <SheetFooter className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={handleReset}>
                Reset filters
              </Button>
              <Button onClick={handleApply}>Show products</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </header>

      {visible.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No products match these filters. Reset filters to see the full list.
          </CardContent>
        </Card>
      ) : (
        <ul className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
          {visible.map((product) => (
            <li key={product.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardDescription>{product.category}</CardDescription>
                  <CardTitle className="text-base">{product.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-3">
                  <span className="font-mono text-sm">{formatPrice(product.price)}</span>
                  {product.inStock ? (
                    <Badge variant="success">
                      <CircleCheck aria-hidden="true" />
                      In stock
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <CircleX aria-hidden="true" />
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
