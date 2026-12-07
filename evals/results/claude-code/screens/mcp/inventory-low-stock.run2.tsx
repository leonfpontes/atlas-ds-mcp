import { useMemo, useState } from "react"
import { CircleCheck, Package, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Toaster } from "@/components/ui/sonner"

type Product = {
  id: string
  name: string
  sku: string
  category: string
  stock: number
  reorderPoint: number
  unit: string
}

const ALL_CATEGORIES = "all"

// Example data: not measured stock. Replace with the inventory API.
const CATEGORIES: string[] = ["Bakery", "Beverages", "Dairy", "Pantry", "Produce"]

const PRODUCTS: Product[] = [
  { id: "p-1001", name: "Sourdough loaf", sku: "BAK-010", category: "Bakery", stock: 4, reorderPoint: 12, unit: "loaves" },
  { id: "p-1002", name: "Croissant (box of 6)", sku: "BAK-022", category: "Bakery", stock: 18, reorderPoint: 10, unit: "boxes" },
  { id: "p-1003", name: "Oat milk, 1 L", sku: "BEV-031", category: "Beverages", stock: 9, reorderPoint: 24, unit: "cartons" },
  { id: "p-1004", name: "Sparkling water, 500 ml", sku: "BEV-044", category: "Beverages", stock: 60, reorderPoint: 30, unit: "bottles" },
  { id: "p-1005", name: "Whole milk, 2 L", sku: "DAI-005", category: "Dairy", stock: 14, reorderPoint: 20, unit: "bottles" },
  { id: "p-1006", name: "Cheddar, 250 g", sku: "DAI-017", category: "Dairy", stock: 22, reorderPoint: 8, unit: "packs" },
  { id: "p-1007", name: "Basmati rice, 5 kg", sku: "PAN-102", category: "Pantry", stock: 3, reorderPoint: 6, unit: "bags" },
  { id: "p-1008", name: "Chickpeas, 400 g", sku: "PAN-118", category: "Pantry", stock: 40, reorderPoint: 15, unit: "cans" },
  { id: "p-1009", name: "Bananas, loose", sku: "PRO-201", category: "Produce", stock: 7, reorderPoint: 25, unit: "kg" },
  { id: "p-1010", name: "Baby spinach, 200 g", sku: "PRO-214", category: "Produce", stock: 31, reorderPoint: 12, unit: "bags" },
]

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
    () => PRODUCTS.filter((product) => product.stock < product.reorderPoint).length,
    [],
  )

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <Toaster />

      {lowStockCount > 0 && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>
            {lowStockCount} {lowStockCount === 1 ? "item is" : "items are"} below the reorder point
          </AlertTitle>
          <AlertDescription>
            Request a reorder for the rows marked Below reorder point before the next delivery.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Inventory</CardTitle>
          <CardDescription>
            Stock level and reorder point for each product. Example data.
          </CardDescription>
          <CardAction>
            <div className="flex items-center gap-2">
              <label
                htmlFor="inventory-category-filter"
                className="text-sm font-medium text-foreground"
              >
                Category
              </label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="inventory-category-filter" className="w-44">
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
          </CardAction>
        </CardHeader>

        <CardContent>
          <Table>
            <TableCaption>
              {visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"} shown
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right">Reorder point</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    <Package className="mx-auto mb-2 size-5" aria-hidden="true" />
                    No products in this category.
                  </TableCell>
                </TableRow>
              )}
              {visibleProducts.map((product) => {
                const isLow = product.stock < product.reorderPoint
                return (
                  <TableRow key={product.id}>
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
                      {isLow ? (
                        <Badge variant="warning">
                          <TriangleAlert />
                          Below reorder point
                        </Badge>
                      ) : (
                        <Badge variant="success">
                          <CircleCheck />
                          In stock
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isLow && (
                        <Button
                          variant="outline"
                          onClick={() =>
                            toast.success(`Reorder requested for ${product.name}`)
                          }
                        >
                          Request reorder
                        </Button>
                      )}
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
