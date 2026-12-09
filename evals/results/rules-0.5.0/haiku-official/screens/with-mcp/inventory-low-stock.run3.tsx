import { useState } from "react"
import { CircleCheck, CircleX, TriangleAlert, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type Product = {
  id: string
  name: string
  sku: string
  category: string
  stock: number
  reorderPoint: number
}

type StockStatus = {
  label: string
  variant: "success" | "warning" | "destructive"
  icon: LucideIcon
}

const ALL_CATEGORIES = "all"

const PRODUCTS: Product[] = [
  { id: "p1", name: "Organic whole milk 1 L", sku: "DAI-1001", category: "Dairy", stock: 24, reorderPoint: 12 },
  { id: "p2", name: "Free-range eggs, 12 pack", sku: "DAI-1004", category: "Dairy", stock: 5, reorderPoint: 10 },
  { id: "p3", name: "Sourdough loaf", sku: "BAK-2010", category: "Bakery", stock: 0, reorderPoint: 6 },
  { id: "p4", name: "Croissant, butter", sku: "BAK-2014", category: "Bakery", stock: 18, reorderPoint: 8 },
  { id: "p5", name: "Gala apples, 1 kg", sku: "PRO-3002", category: "Produce", stock: 40, reorderPoint: 15 },
  { id: "p6", name: "Baby spinach, 150 g", sku: "PRO-3007", category: "Produce", stock: 7, reorderPoint: 9 },
  { id: "p7", name: "Basmati rice, 2 kg", sku: "PAN-4003", category: "Pantry", stock: 32, reorderPoint: 10 },
  { id: "p8", name: "Extra virgin olive oil, 500 ml", sku: "PAN-4011", category: "Pantry", stock: 11, reorderPoint: 6 },
  { id: "p9", name: "Sparkling water, 6 pack", sku: "BEV-5005", category: "Beverages", stock: 4, reorderPoint: 8 },
  { id: "p10", name: "Cold brew coffee, 330 ml", sku: "BEV-5009", category: "Beverages", stock: 27, reorderPoint: 12 },
]

const CATEGORIES = Array.from(new Set(PRODUCTS.map((p) => p.category)))

function getStockStatus(product: Product): StockStatus {
  if (product.stock === 0) {
    return { label: "Out of stock", variant: "destructive", icon: CircleX }
  }
  if (product.stock <= product.reorderPoint) {
    return { label: "Below reorder point", variant: "warning", icon: TriangleAlert }
  }
  return { label: "In stock", variant: "success", icon: CircleCheck }
}

export default function InventoryScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)

  const visibleProducts =
    category === ALL_CATEGORIES
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === category)

  const lowStockProducts = PRODUCTS.filter((product) => product.stock <= product.reorderPoint)

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">Inventory</h1>
          <Badge variant="warning">Example data</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Fernhill Market stock levels by product. Items at or below their reorder point are flagged.
        </p>
      </header>

      {lowStockProducts.length > 0 && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>
            {lowStockProducts.length} {lowStockProducts.length === 1 ? "item is" : "items are"} at or below reorder point
          </AlertTitle>
          <AlertDescription>
            Reorder these products before the next delivery to avoid empty shelves.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>
            {visibleProducts.length} of {PRODUCTS.length} products shown
          </CardDescription>
          <CardAction>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="category-filter" className="text-sm font-medium text-foreground">
                Category
              </label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="category-filter" className="w-48">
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
                const status = getStockStatus(product)
                const StatusIcon = status.icon
                const needsReorder = product.stock <= product.reorderPoint
                return (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell className="text-right tabular-nums">{product.stock}</TableCell>
                    <TableCell className="text-right tabular-nums">{product.reorderPoint}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>
                        <StatusIcon aria-hidden="true" />
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {needsReorder && (
                        <Button
                          variant="outline"
                          onClick={() => toast.success(`Reorder requested for ${product.name}`)}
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

      <Toaster />
    </main>
  )
}
