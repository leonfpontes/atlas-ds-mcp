import { useMemo, useState } from "react"
import { CircleCheck, Package, ShoppingCart, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Product = {
  id: string
  name: string
  sku: string
  category: string
  unit: string
  stock: number
  reorderPoint: number
}

const ALL_CATEGORIES = "all"

// Example data: not measured stock. Replace with the store's inventory feed.
const PRODUCTS: Product[] = [
  { id: "p-1001", name: "Whole milk, 1 L", sku: "DAI-0101", category: "Dairy", unit: "bottles", stock: 42, reorderPoint: 20 },
  { id: "p-1002", name: "Free-range eggs, 12 pack", sku: "DAI-0144", category: "Dairy", unit: "cartons", stock: 6, reorderPoint: 15 },
  { id: "p-1003", name: "Sourdough loaf", sku: "BAK-0210", category: "Bakery", unit: "loaves", stock: 9, reorderPoint: 10 },
  { id: "p-1004", name: "Rolled oats, 1 kg", sku: "DRY-0320", category: "Dry goods", unit: "bags", stock: 34, reorderPoint: 12 },
  { id: "p-1005", name: "Olive oil, extra virgin 500 ml", sku: "DRY-0355", category: "Dry goods", unit: "bottles", stock: 3, reorderPoint: 8 },
  { id: "p-1006", name: "Baby spinach, 200 g", sku: "PRO-0412", category: "Produce", unit: "bags", stock: 18, reorderPoint: 10 },
  { id: "p-1007", name: "Gala apples, per kg", sku: "PRO-0430", category: "Produce", unit: "kg", stock: 4, reorderPoint: 25 },
  { id: "p-1008", name: "Dark roast coffee beans, 250 g", sku: "BEV-0508", category: "Beverages", unit: "bags", stock: 11, reorderPoint: 6 },
  { id: "p-1009", name: "Sparkling water, 12 pack", sku: "BEV-0520", category: "Beverages", unit: "packs", stock: 0, reorderPoint: 5 },
  { id: "p-1010", name: "Dish soap, lemon 750 ml", sku: "HOM-0610", category: "Household", unit: "bottles", stock: 16, reorderPoint: 6 },
]

const CATEGORIES = Array.from(new Set(PRODUCTS.map((product) => product.category))).sort()

function isLowStock(product: Product) {
  return product.stock < product.reorderPoint
}

export default function InventoryLowStockScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)

  const visibleProducts = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === category),
    [category],
  )

  const lowStockCount = useMemo(
    () => visibleProducts.filter(isLowStock).length,
    [visibleProducts],
  )

  function requestReorder(product: Product) {
    toast.success(`${product.name} added to the reorder list`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Package className="size-5 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Fernhill Market stock levels. Items below their reorder point are flagged.
        </p>
      </header>

      {lowStockCount > 0 ? (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>
            {lowStockCount} {lowStockCount === 1 ? "item is" : "items are"} low on stock
          </AlertTitle>
          <AlertDescription>
            Reorder before the next delivery to keep these shelves stocked.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="success">
          <CircleCheck />
          <AlertTitle>No items are low on stock</AlertTitle>
          <AlertDescription>All products in this view are at or above their reorder point.</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>
            Showing {visibleProducts.length} of {PRODUCTS.length} products.
          </CardDescription>
          <div>
            <Badge variant="warning">
              <TriangleAlert />
              Example data
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:max-w-xs">
            <label htmlFor="category-filter" className="text-sm font-medium">
              Category
            </label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category-filter" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
                {CATEGORIES.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right">Reorder point</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleProducts.map((product) => {
                const low = isLowStock(product)
                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{product.name}</span>
                        <span className="text-xs text-muted-foreground">{product.sku}</span>
                      </div>
                    </TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>
                      {low ? (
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
                    <TableCell className="text-right tabular-nums">
                      {product.stock} {product.unit}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {product.reorderPoint}
                    </TableCell>
                    <TableCell className="text-right">
                      {low ? (
                        <Button variant="outline" onClick={() => requestReorder(product)}>
                          <ShoppingCart />
                          Reorder
                          <span className="sr-only">{product.name}</span>
                        </Button>
                      ) : null}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
