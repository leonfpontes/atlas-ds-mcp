import { useMemo, useState } from "react"
import { CircleCheck, ShoppingCart, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Category = "dry-goods" | "produce" | "dairy" | "bakery" | "household"

type Product = {
  id: string
  name: string
  sku: string
  category: Category
  stock: number
  reorderPoint: number
  unit: string
}

const ALL_CATEGORIES = "all"

const CATEGORY_LABELS: Record<Category, string> = {
  "dry-goods": "Dry goods",
  produce: "Produce",
  dairy: "Dairy",
  bakery: "Bakery",
  household: "Household",
}

const PRODUCTS: Product[] = [
  { id: "p-1001", name: "Rolled oats 1 kg", sku: "FH-DG-1001", category: "dry-goods", stock: 42, reorderPoint: 20, unit: "bags" },
  { id: "p-1002", name: "Basmati rice 5 kg", sku: "FH-DG-1002", category: "dry-goods", stock: 6, reorderPoint: 12, unit: "bags" },
  { id: "p-1003", name: "Chickpeas 400 g tin", sku: "FH-DG-1003", category: "dry-goods", stock: 18, reorderPoint: 24, unit: "tins" },
  { id: "p-2001", name: "Gala apples", sku: "FH-PR-2001", category: "produce", stock: 96, reorderPoint: 40, unit: "kg" },
  { id: "p-2002", name: "Baby spinach 150 g", sku: "FH-PR-2002", category: "produce", stock: 4, reorderPoint: 15, unit: "packs" },
  { id: "p-2003", name: "Hass avocados", sku: "FH-PR-2003", category: "produce", stock: 30, reorderPoint: 25, unit: "each" },
  { id: "p-3001", name: "Whole milk 2 L", sku: "FH-DY-3001", category: "dairy", stock: 11, reorderPoint: 18, unit: "bottles" },
  { id: "p-3002", name: "Greek yoghurt 500 g", sku: "FH-DY-3002", category: "dairy", stock: 27, reorderPoint: 10, unit: "tubs" },
  { id: "p-3003", name: "Cheddar block 400 g", sku: "FH-DY-3003", category: "dairy", stock: 9, reorderPoint: 8, unit: "blocks" },
  { id: "p-4001", name: "Sourdough loaf", sku: "FH-BK-4001", category: "bakery", stock: 3, reorderPoint: 10, unit: "loaves" },
  { id: "p-4002", name: "Wholemeal rolls (6)", sku: "FH-BK-4002", category: "bakery", stock: 22, reorderPoint: 12, unit: "packs" },
  { id: "p-5001", name: "Dishwasher tablets (30)", sku: "FH-HH-5001", category: "household", stock: 14, reorderPoint: 6, unit: "boxes" },
  { id: "p-5002", name: "Kitchen roll (2 pack)", sku: "FH-HH-5002", category: "household", stock: 5, reorderPoint: 8, unit: "packs" },
]

export default function InventoryLowStockScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)

  const visibleProducts = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === category),
    [category]
  )

  const lowStockCount = useMemo(
    () => PRODUCTS.filter((product) => product.stock < product.reorderPoint).length,
    []
  )

  const handleReorder = (product: Product) => {
    toast.success(`Reorder added for ${product.name}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[28px] font-semibold leading-tight">Inventory</h1>
          <Badge variant="warning">
            <TriangleAlert />
            Example data
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Stock levels across the Fernhill Market shop floor and stockroom.
        </p>
      </header>

      {lowStockCount > 0 ? (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>
            {lowStockCount} {lowStockCount === 1 ? "item is" : "items are"} below reorder point
          </AlertTitle>
          <AlertDescription>
            Rows marked Low stock have fewer units than their reorder point. Reorder them before the next delivery.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="success">
          <CircleCheck />
          <AlertTitle>All items are above their reorder point</AlertTitle>
          <AlertDescription>No reorders are needed right now.</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2 sm:max-w-xs">
        <label htmlFor="inventory-category" className="text-sm font-medium">
          Category
        </label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger id="inventory-category" className="w-full">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((key) => (
              <SelectItem key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
        <Table>
          <TableCaption>
            {visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"} shown
          </TableCaption>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">In stock</TableHead>
              <TableHead className="text-right">Reorder point</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No products in this category.
                </TableCell>
              </TableRow>
            ) : (
              visibleProducts.map((product) => {
                const isLow = product.stock < product.reorderPoint
                return (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="font-mono text-muted-foreground">{product.sku}</TableCell>
                    <TableCell>{CATEGORY_LABELS[product.category]}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {product.stock} {product.unit}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {product.reorderPoint} {product.unit}
                    </TableCell>
                    <TableCell>
                      {isLow ? (
                        <Badge variant="warning">
                          <TriangleAlert />
                          Low stock
                        </Badge>
                      ) : (
                        <Badge variant="success">
                          <CircleCheck />
                          In stock
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isLow ? (
                        <Button
                          variant="outline"
                          size="default"
                          onClick={() => handleReorder(product)}
                          aria-label={`Reorder ${product.name}`}
                        >
                          <ShoppingCart />
                          Reorder
                        </Button>
                      ) : null}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </main>
  )
}
