import { useMemo, useState } from "react"
import { AlertTriangle, PackageSearch } from "lucide-react"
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
  onHand: number
  reorderPoint: number
  unit: string
}

const ALL_CATEGORIES = "all"

const PRODUCTS: Product[] = [
  { id: "p1", name: "Organic whole milk", sku: "DRY-1001", category: "Dairy", onHand: 42, reorderPoint: 20, unit: "1 L" },
  { id: "p2", name: "Free-range eggs", sku: "DRY-1002", category: "Dairy", onHand: 6, reorderPoint: 24, unit: "12 pack" },
  { id: "p3", name: "Sourdough loaf", sku: "BKR-2001", category: "Bakery", onHand: 14, reorderPoint: 10, unit: "each" },
  { id: "p4", name: "Croissant", sku: "BKR-2002", category: "Bakery", onHand: 3, reorderPoint: 12, unit: "each" },
  { id: "p5", name: "Gala apples", sku: "PRD-3001", category: "Produce", onHand: 80, reorderPoint: 30, unit: "kg" },
  { id: "p6", name: "Baby spinach", sku: "PRD-3002", category: "Produce", onHand: 9, reorderPoint: 15, unit: "250 g" },
  { id: "p7", name: "Sparkling water", sku: "BEV-4001", category: "Beverages", onHand: 58, reorderPoint: 40, unit: "1 L" },
  { id: "p8", name: "Cold brew coffee", sku: "BEV-4002", category: "Beverages", onHand: 11, reorderPoint: 12, unit: "330 ml" },
  { id: "p9", name: "Dark chocolate bar", sku: "PAN-5001", category: "Pantry", onHand: 25, reorderPoint: 10, unit: "100 g" },
  { id: "p10", name: "Rolled oats", sku: "PAN-5002", category: "Pantry", onHand: 4, reorderPoint: 8, unit: "1 kg" },
]

function isBelowReorder(product: Product) {
  return product.onHand <= product.reorderPoint
}

function stockPercent(product: Product) {
  const scale = Math.max(product.reorderPoint * 3, product.onHand)
  return Math.min(100, Math.round((product.onHand / scale) * 100))
}

export default function InventoryScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)

  const categories = useMemo(
    () => Array.from(new Set(PRODUCTS.map((product) => product.category))).sort(),
    []
  )

  const visibleProducts = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === category),
    [category]
  )

  const lowStockCount = useMemo(
    () => PRODUCTS.filter(isBelowReorder).length,
    []
  )

  function handleReorder(product: Product) {
    toast.success(`Reorder placed for ${product.name}`, {
      description: `SKU ${product.sku}`,
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Inventory
          </h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market stock levels across all categories.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Category</span>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-44" aria-label="Filter by category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
              {categories.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      {lowStockCount > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>
            {lowStockCount} {lowStockCount === 1 ? "item" : "items"} below reorder point
          </AlertTitle>
          <AlertDescription>
            Items marked Low stock have on-hand quantities at or under their reorder point.
          </AlertDescription>
        </Alert>
      )}

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="w-64">Stock level</TableHead>
              <TableHead className="text-right">On hand</TableHead>
              <TableHead className="text-right">Reorder point</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleProducts.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <PackageSearch className="size-5" />
                    No products in this category.
                  </div>
                </TableCell>
              </TableRow>
            )}

            {visibleProducts.map((product) => {
              const low = isBelowReorder(product)
              const percent = stockPercent(product)

              return (
                <TableRow key={product.id} className={low ? "bg-destructive/5" : undefined}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{product.name}</span>
                      <span className="text-xs text-muted-foreground">{product.unit}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {product.sku}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{product.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1.5">
                      <div
                        className="h-2 w-full overflow-hidden rounded-full bg-muted"
                        role="meter"
                        aria-label={`${product.name} stock level`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                      >
                        <div
                          className={
                            low
                              ? "h-full rounded-full bg-destructive"
                              : "h-full rounded-full bg-primary"
                          }
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      {low && (
                        <Badge variant="destructive" className="w-fit gap-1">
                          <AlertTriangle className="size-3" />
                          Low stock
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {product.onHand}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {product.reorderPoint}
                  </TableCell>
                  <TableCell className="text-right">
                    {low ? (
                      <Button size="sm" variant="outline" onClick={() => handleReorder(product)}>
                        Reorder
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">In range</span>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
