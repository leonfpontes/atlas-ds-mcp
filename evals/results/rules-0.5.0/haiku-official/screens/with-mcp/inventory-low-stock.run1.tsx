import { useId, useMemo, useState } from "react"
import { CircleCheck, TriangleAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Product = {
  id: string
  name: string
  sku: string
  category: string
  stock: number
  reorderPoint: number
}

const ALL_CATEGORIES = "all"

const CATEGORIES = ["Produce", "Dairy", "Bakery", "Pantry", "Beverages"]

const PRODUCTS: Product[] = [
  { id: "p1", name: "Organic bananas", sku: "PRD-1001", category: "Produce", stock: 42, reorderPoint: 20 },
  { id: "p2", name: "Baby spinach 150 g", sku: "PRD-1017", category: "Produce", stock: 6, reorderPoint: 12 },
  { id: "p3", name: "Whole milk 1 L", sku: "DRY-2003", category: "Dairy", stock: 18, reorderPoint: 24 },
  { id: "p4", name: "Greek yogurt 500 g", sku: "DRY-2011", category: "Dairy", stock: 31, reorderPoint: 15 },
  { id: "p5", name: "Sourdough loaf", sku: "BKY-3004", category: "Bakery", stock: 4, reorderPoint: 10 },
  { id: "p6", name: "Rolled oats 1 kg", sku: "PAN-4002", category: "Pantry", stock: 27, reorderPoint: 10 },
  { id: "p7", name: "Extra virgin olive oil 750 ml", sku: "PAN-4019", category: "Pantry", stock: 9, reorderPoint: 8 },
  { id: "p8", name: "Sparkling water 1.5 L", sku: "BEV-5008", category: "Beverages", stock: 3, reorderPoint: 12 },
  { id: "p9", name: "Cold brew coffee 330 ml", sku: "BEV-5014", category: "Beverages", stock: 22, reorderPoint: 12 },
]

const isLowStock = (product: Product) => product.stock < product.reorderPoint

export default function InventoryScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)
  const categorySelectId = useId()

  const visibleProducts = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === category),
    [category]
  )

  const lowStockProducts = useMemo(() => PRODUCTS.filter(isLowStock), [])

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        {lowStockProducts.length > 0 && (
          <Alert variant="warning">
            <TriangleAlert />
            <AlertTitle>
              {lowStockProducts.length} {lowStockProducts.length === 1 ? "item is" : "items are"} below the reorder point
            </AlertTitle>
            <AlertDescription>
              {lowStockProducts.map((product) => product.name).join(", ")}. Reorder before the next delivery.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CardTitle>Inventory</CardTitle>
              <Badge variant="warning">Example data</Badge>
            </div>
            <CardDescription>Fernhill Market. Stock on hand against each reorder point.</CardDescription>
            <CardAction>
              <div className="flex items-center gap-3">
                <label htmlFor={categorySelectId} className="text-sm font-medium text-foreground">
                  Category
                </label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id={categorySelectId} className="w-44">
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
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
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
                  const low = isLowStock(product)
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-muted-foreground">{product.sku}</div>
                      </TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="text-right tabular-nums">{product.stock}</TableCell>
                      <TableCell className="text-right tabular-nums">{product.reorderPoint}</TableCell>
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
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
