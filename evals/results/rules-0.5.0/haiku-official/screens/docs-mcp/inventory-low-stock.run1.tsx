import { useMemo, useState } from "react"
import { CircleCheck, Package, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
} from "@/components/ui/card"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"

type Product = {
  id: string
  name: string
  sku: string
  category: string
  onHand: number
  reorderPoint: number
}

const PRODUCTS: Product[] = [
  { id: "p-1001", name: "Whole milk, 1 L", sku: "DAI-0101", category: "Dairy", onHand: 42, reorderPoint: 20 },
  { id: "p-1002", name: "Free-range eggs, 12 pack", sku: "DAI-0114", category: "Dairy", onHand: 6, reorderPoint: 15 },
  { id: "p-1003", name: "Sourdough loaf", sku: "BAK-0203", category: "Bakery", onHand: 9, reorderPoint: 10 },
  { id: "p-1004", name: "Croissant, butter", sku: "BAK-0218", category: "Bakery", onHand: 24, reorderPoint: 12 },
  { id: "p-1005", name: "Roma tomatoes, 1 kg", sku: "PRO-0307", category: "Produce", onHand: 4, reorderPoint: 12 },
  { id: "p-1006", name: "Baby spinach, 200 g", sku: "PRO-0322", category: "Produce", onHand: 31, reorderPoint: 15 },
  { id: "p-1007", name: "Sparkling water, 6 pack", sku: "BEV-0410", category: "Beverages", onHand: 18, reorderPoint: 10 },
  { id: "p-1008", name: "Cold brew coffee, 500 ml", sku: "BEV-0426", category: "Beverages", onHand: 7, reorderPoint: 8 },
  { id: "p-1009", name: "Dark chocolate bar, 85%", sku: "PAN-0508", category: "Pantry", onHand: 56, reorderPoint: 20 },
  { id: "p-1010", name: "Rolled oats, 1 kg", sku: "PAN-0519", category: "Pantry", onHand: 13, reorderPoint: 14 },
  { id: "p-1011", name: "Dish soap, lemon", sku: "HOM-0611", category: "Household", onHand: 22, reorderPoint: 10 },
  { id: "p-1012", name: "Paper towels, 3 roll", sku: "HOM-0627", category: "Household", onHand: 2, reorderPoint: 10 },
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
    () => PRODUCTS.filter((p) => p.onHand < p.reorderPoint).length,
    []
  )

  function handleCreateOrder() {
    toast.success(
      lowStockCount === 1
        ? "Purchase order draft created for 1 item"
        : `Purchase order draft created for ${lowStockCount} items`
    )
  }

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold">Inventory</h1>
              <Badge variant="warning">Example data</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Fernhill Market stock levels across all categories.
            </p>
          </div>
          <Button onClick={handleCreateOrder}>Create purchase order</Button>
        </header>

        {lowStockCount > 0 && (
          <Alert variant="warning">
            <TriangleAlert />
            <AlertTitle>
              {lowStockCount === 1
                ? "1 item is below its reorder point"
                : `${lowStockCount} items are below their reorder point`}
            </AlertTitle>
            <AlertDescription>
              Reorder these items before they run out. They are marked Low stock in the table.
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
              <div className="flex items-center gap-2">
                <label htmlFor="category-filter" className="text-sm font-medium">
                  Category
                </label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="category-filter" className="w-44">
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
            </CardAction>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">On hand</TableHead>
                  <TableHead className="text-right">Reorder point</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleProducts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No products in this category.
                    </TableCell>
                  </TableRow>
                )}
                {visibleProducts.map((product) => {
                  const isLow = product.onHand < product.reorderPoint
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{product.name}</span>
                          <span className="text-xs text-muted-foreground">{product.sku}</span>
                        </div>
                      </TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="text-right tabular-nums">{product.onHand}</TableCell>
                      <TableCell className="text-right tabular-nums">{product.reorderPoint}</TableCell>
                      <TableCell>
                        {isLow ? (
                          <Badge variant="warning">
                            <TriangleAlert className="size-3.5" />
                            Low stock
                          </Badge>
                        ) : (
                          <Badge variant="success">
                            <CircleCheck className="size-3.5" />
                            In stock
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Package className="size-3.5" />
          Low stock means on hand is below the reorder point.
        </p>
      </div>
      <Toaster />
    </main>
  )
}
