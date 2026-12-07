import { useMemo, useState } from "react"
import { CircleCheck, TriangleAlert } from "lucide-react"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent } from "@/components/ui/card"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"

type Product = {
  id: string
  name: string
  sku: string
  category: string
  stock: number
  reorderPoint: number
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Whole milk 1 L", sku: "DAI-1001", category: "Dairy", stock: 24, reorderPoint: 12 },
  { id: "p2", name: "Free-range eggs, 12 pack", sku: "DAI-1008", category: "Dairy", stock: 4, reorderPoint: 10 },
  { id: "p3", name: "Sourdough loaf", sku: "BAK-2004", category: "Bakery", stock: 9, reorderPoint: 8 },
  { id: "p4", name: "Croissant, butter", sku: "BAK-2011", category: "Bakery", stock: 3, reorderPoint: 10 },
  { id: "p5", name: "Gala apples, 1 kg", sku: "PRD-3002", category: "Produce", stock: 31, reorderPoint: 15 },
  { id: "p6", name: "Baby spinach, 200 g", sku: "PRD-3017", category: "Produce", stock: 6, reorderPoint: 10 },
  { id: "p7", name: "Olive oil, extra virgin 750 ml", sku: "PAN-4003", category: "Pantry", stock: 14, reorderPoint: 6 },
  { id: "p8", name: "Basmati rice, 2 kg", sku: "PAN-4022", category: "Pantry", stock: 5, reorderPoint: 6 },
  { id: "p9", name: "Dark roast coffee beans, 500 g", sku: "BEV-5006", category: "Beverages", stock: 11, reorderPoint: 8 },
  { id: "p10", name: "Sparkling water, 6 pack", sku: "BEV-5019", category: "Beverages", stock: 2, reorderPoint: 8 },
]

const CATEGORIES = ["Dairy", "Bakery", "Produce", "Pantry", "Beverages"]

export default function InventoryScreen() {
  const [category, setCategory] = useState<string>("all")

  const lowStockCount = useMemo(
    () => PRODUCTS.filter((p) => p.stock <= p.reorderPoint).length,
    []
  )

  const visibleProducts = useMemo(
    () => (category === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === category)),
    [category]
  )

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold">Inventory</h1>
          <Badge variant="warning">Example data</Badge>
        </div>
        <p className="text-sm text-muted-foreground">Fernhill Market, stock levels by product.</p>
      </div>

      {lowStockCount > 0 && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>{lowStockCount} products are below their reorder point</AlertTitle>
          <AlertDescription>Check the status column and reorder before the next delivery.</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>
            Showing {visibleProducts.length} of {PRODUCTS.length} products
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
                  <SelectItem value="all">All categories</SelectItem>
                  {CATEGORIES.map((c) => (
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
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right">Reorder point</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleProducts.map((p) => {
                const low = p.stock <= p.reorderPoint
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{p.name}</span>
                        <span className="text-xs text-muted-foreground">{p.sku}</span>
                      </div>
                    </TableCell>
                    <TableCell>{p.category}</TableCell>
                    <TableCell className="text-right tabular-nums">{p.stock}</TableCell>
                    <TableCell className="text-right tabular-nums">{p.reorderPoint}</TableCell>
                    <TableCell>
                      {low ? (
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
