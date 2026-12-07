import { useMemo, useState } from "react"
import { AlertTriangle, Package } from "lucide-react"
import { toast } from "sonner"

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

const PRODUCTS: Product[] = [
  { id: "p-001", name: "Organic whole milk", sku: "DAI-1001", category: "Dairy", stock: 42, reorderPoint: 20, unit: "1 L" },
  { id: "p-002", name: "Free-range eggs", sku: "DAI-1004", category: "Dairy", stock: 6, reorderPoint: 15, unit: "12 pack" },
  { id: "p-003", name: "Sourdough loaf", sku: "BAK-2010", category: "Bakery", stock: 9, reorderPoint: 10, unit: "each" },
  { id: "p-004", name: "Croissant", sku: "BAK-2014", category: "Bakery", stock: 30, reorderPoint: 12, unit: "each" },
  { id: "p-005", name: "Gala apples", sku: "PRD-3002", category: "Produce", stock: 4, reorderPoint: 25, unit: "1 kg" },
  { id: "p-006", name: "Baby spinach", sku: "PRD-3007", category: "Produce", stock: 18, reorderPoint: 10, unit: "150 g" },
  { id: "p-007", name: "Dark roast coffee", sku: "PAN-4003", category: "Pantry", stock: 11, reorderPoint: 8, unit: "250 g" },
  { id: "p-008", name: "Basmati rice", sku: "PAN-4011", category: "Pantry", stock: 3, reorderPoint: 10, unit: "2 kg" },
  { id: "p-009", name: "Sparkling water", sku: "BEV-5005", category: "Beverages", stock: 64, reorderPoint: 24, unit: "500 ml" },
  { id: "p-010", name: "Oat milk", sku: "BEV-5009", category: "Beverages", stock: 13, reorderPoint: 12, unit: "1 L" },
]

const ALL_CATEGORIES = "all"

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
    toast.success(`Reorder requested for ${product.name}`, {
      description: `SKU ${product.sku} added to the purchase queue.`,
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Inventory
          </h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market stock levels across all categories.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {lowStockCount > 0 && (
            <Badge variant="destructive" className="gap-1">
              <AlertTriangle className="size-3" aria-hidden="true" />
              {lowStockCount} below reorder point
            </Badge>
          )}

          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-44" aria-label="Filter by category">
              <SelectValue placeholder="All categories" />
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
      </header>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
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
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  No products in this category.
                </TableCell>
              </TableRow>
            )}

            {visibleProducts.map((product) => {
              const isLow = product.stock < product.reorderPoint

              return (
                <TableRow
                  key={product.id}
                  className={isLow ? "bg-destructive/5" : undefined}
                >
                  <TableCell className="font-medium text-foreground">
                    <div className="flex items-center gap-2">
                      <Package className="size-4 text-muted-foreground" aria-hidden="true" />
                      <span>{product.name}</span>
                      <span className="text-xs text-muted-foreground">({product.unit})</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {product.sku}
                  </TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell
                    className={`text-right tabular-nums ${
                      isLow ? "font-semibold text-destructive" : "text-foreground"
                    }`}
                  >
                    {product.stock}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {product.reorderPoint}
                  </TableCell>
                  <TableCell>
                    {isLow ? (
                      <Badge variant="destructive" className="gap-1">
                        <AlertTriangle className="size-3" aria-hidden="true" />
                        Reorder
                      </Badge>
                    ) : (
                      <Badge variant="secondary">In stock</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {isLow && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReorder(product)}
                      >
                        Reorder
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </main>
  )
}
