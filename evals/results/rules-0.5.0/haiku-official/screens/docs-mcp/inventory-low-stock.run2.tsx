import { useMemo, useState } from "react"
import { CircleCheck, CircleX, PackagePlus, TriangleAlert } from "lucide-react"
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
  stock: number
  reorderPoint: number
  unit: string
}

const ALL_CATEGORIES = "all"

const PRODUCTS: Product[] = [
  { id: "p-1001", name: "Whole milk, 1 L", sku: "DAI-0101", category: "Dairy", stock: 42, reorderPoint: 20, unit: "bottles" },
  { id: "p-1002", name: "Greek yogurt, 500 g", sku: "DAI-0214", category: "Dairy", stock: 6, reorderPoint: 12, unit: "tubs" },
  { id: "p-1003", name: "Sourdough loaf", sku: "BAK-0007", category: "Bakery", stock: 9, reorderPoint: 8, unit: "loaves" },
  { id: "p-1004", name: "Rolled oats, 1 kg", sku: "PAN-0330", category: "Pantry", stock: 0, reorderPoint: 10, unit: "bags" },
  { id: "p-1005", name: "Extra virgin olive oil, 750 ml", sku: "PAN-0412", category: "Pantry", stock: 17, reorderPoint: 6, unit: "bottles" },
  { id: "p-1006", name: "Free-range eggs, 12 pack", sku: "DAI-0158", category: "Dairy", stock: 3, reorderPoint: 15, unit: "cartons" },
  { id: "p-1007", name: "Apples, Gala", sku: "PRO-0622", category: "Produce", stock: 58, reorderPoint: 25, unit: "kg" },
  { id: "p-1008", name: "Baby spinach, 200 g", sku: "PRO-0648", category: "Produce", stock: 11, reorderPoint: 14, unit: "bags" },
  { id: "p-1009", name: "Dark roast coffee beans, 500 g", sku: "BEV-0093", category: "Beverages", stock: 24, reorderPoint: 10, unit: "bags" },
  { id: "p-1010", name: "Sparkling water, 12 pack", sku: "BEV-0120", category: "Beverages", stock: 4, reorderPoint: 5, unit: "packs" },
]

function stockStatus(product: Product) {
  if (product.stock === 0) {
    return { key: "out", label: "Out of stock" as const }
  }
  if (product.stock < product.reorderPoint) {
    return { key: "low", label: "Below reorder point" as const }
  }
  return { key: "ok", label: "In stock" as const }
}

export default function InventoryScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)

  const categories = useMemo(
    () => Array.from(new Set(PRODUCTS.map((p) => p.category))).sort(),
    []
  )

  const visibleProducts = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === category),
    [category]
  )

  const lowStockCount = useMemo(
    () => PRODUCTS.filter((p) => p.stock < p.reorderPoint).length,
    []
  )

  function handleReorder(product: Product) {
    toast.success(`Reorder started for ${product.name}`)
  }

  return (
    <main className="min-h-screen bg-background p-6 text-foreground md:p-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
              <Badge variant="warning">Example data</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Fernhill Market stock levels across all categories.
            </p>
          </div>
        </header>

        {lowStockCount > 0 && (
          <Alert variant="warning">
            <TriangleAlert />
            <AlertTitle>
              {lowStockCount} {lowStockCount === 1 ? "item is" : "items are"} below reorder point
            </AlertTitle>
            <AlertDescription>
              Review the rows marked Below reorder point or Out of stock and reorder before stock runs out.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Products</CardTitle>
            <CardDescription>
              Showing {visibleProducts.length} of {PRODUCTS.length} products
            </CardDescription>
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
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-hidden rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Stock</TableHead>
                    <TableHead className="text-right">Reorder point</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">
                      <span className="sr-only">Actions</span>
                    </TableHead>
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
                    const status = stockStatus(product)
                    const needsReorder = status.key !== "ok"
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {product.stock} {product.unit}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {product.reorderPoint}
                        </TableCell>
                        <TableCell>
                          {status.key === "ok" && (
                            <Badge variant="success">
                              <CircleCheck />
                              {status.label}
                            </Badge>
                          )}
                          {status.key === "low" && (
                            <Badge variant="warning">
                              <TriangleAlert />
                              {status.label}
                            </Badge>
                          )}
                          {status.key === "out" && (
                            <Badge variant="destructive">
                              <CircleX />
                              {status.label}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {needsReorder && (
                            <Button
                              variant="outline"
                              size="default"
                              onClick={() => handleReorder(product)}
                            >
                              <PackagePlus />
                              Reorder {product.name}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
