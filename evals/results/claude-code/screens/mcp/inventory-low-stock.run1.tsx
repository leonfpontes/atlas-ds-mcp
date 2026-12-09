import { useMemo, useState } from "react"
import { CircleCheck, PackagePlus, TriangleAlert } from "lucide-react"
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

type Product = {
  sku: string
  name: string
  category: string
  stock: number
  reorderPoint: number
  unit: string
}

const ALL_CATEGORIES = "all"

const CATEGORIES: string[] = ["Produce", "Bakery", "Dairy", "Pantry", "Household"]

// Example data only: these numbers are not measured stock levels.
const PRODUCTS: Product[] = [
  { sku: "FH-1001", name: "Organic bananas", category: "Produce", stock: 42, reorderPoint: 20, unit: "kg" },
  { sku: "FH-1002", name: "Baby spinach", category: "Produce", stock: 6, reorderPoint: 15, unit: "bags" },
  { sku: "FH-1003", name: "Sourdough loaf", category: "Bakery", stock: 9, reorderPoint: 10, unit: "loaves" },
  { sku: "FH-1004", name: "Croissants (6-pack)", category: "Bakery", stock: 24, reorderPoint: 12, unit: "packs" },
  { sku: "FH-1005", name: "Whole milk 1 L", category: "Dairy", stock: 3, reorderPoint: 18, unit: "bottles" },
  { sku: "FH-1006", name: "Greek yogurt 500 g", category: "Dairy", stock: 30, reorderPoint: 12, unit: "tubs" },
  { sku: "FH-1007", name: "Basmati rice 5 kg", category: "Pantry", stock: 11, reorderPoint: 8, unit: "bags" },
  { sku: "FH-1008", name: "Olive oil 750 ml", category: "Pantry", stock: 2, reorderPoint: 6, unit: "bottles" },
  { sku: "FH-1009", name: "Dish soap 500 ml", category: "Household", stock: 14, reorderPoint: 10, unit: "bottles" },
  { sku: "FH-1010", name: "Paper towels (2-roll)", category: "Household", stock: 5, reorderPoint: 10, unit: "packs" },
]

function isBelowReorderPoint(product: Product): boolean {
  return product.stock < product.reorderPoint
}

export default function InventoryLowStockScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)

  const lowStockCount = useMemo(
    () => PRODUCTS.filter(isBelowReorderPoint).length,
    []
  )

  const visibleProducts = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === category),
    [category]
  )

  function requestReorder(product: Product) {
    toast.success(`Reorder requested for ${product.name}`, {
      description: `${product.sku} · reorder point ${product.reorderPoint} ${product.unit}`,
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">Inventory</h1>
          <Badge variant="warning">
            <TriangleAlert aria-hidden="true" />
            Example data
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Stock levels across Fernhill Market. Items below their reorder point are flagged.
        </p>
      </header>

      {lowStockCount > 0 && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>
            {lowStockCount} {lowStockCount === 1 ? "item is" : "items are"} below reorder point
          </AlertTitle>
          <AlertDescription>
            Request a reorder for each flagged product before the next delivery window.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-2">
          <label htmlFor="inventory-category" className="text-sm font-medium text-foreground">
            Category
          </label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="inventory-category" className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
              {CATEGORIES.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Table>
        <TableCaption>
          Products in {category === ALL_CATEGORIES ? "all categories" : category}, with stock
          level and reorder point.
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Stock</TableHead>
            <TableHead className="text-right">Reorder point</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleProducts.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                No products in this category.
              </TableCell>
            </TableRow>
          )}
          {visibleProducts.map((product) => {
            const low = isBelowReorderPoint(product)
            return (
              <TableRow key={product.sku}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {product.stock} {product.unit}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {product.reorderPoint} {product.unit}
                </TableCell>
                <TableCell>
                  {low ? (
                    <Badge variant="warning">
                      <TriangleAlert aria-hidden="true" />
                      Below reorder point
                    </Badge>
                  ) : (
                    <Badge variant="success">
                      <CircleCheck aria-hidden="true" />
                      In stock
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {low && (
                    <Button
                      variant="outline"
                      size="default"
                      onClick={() => requestReorder(product)}
                    >
                      <PackagePlus />
                      Request reorder
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </main>
  )
}
