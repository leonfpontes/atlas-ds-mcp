import { useMemo, useState } from "react"
import { CircleCheck, ClipboardList, TriangleAlert } from "lucide-react"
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
}

const ALL_CATEGORIES = "all"

// Example data: replace with the inventory API once it is connected.
const PRODUCTS: Product[] = [
  { id: "p-001", name: "Organic bananas", sku: "PRD-1001", category: "Produce", stock: 42, reorderPoint: 20 },
  { id: "p-002", name: "Baby spinach, 200 g", sku: "PRD-1002", category: "Produce", stock: 6, reorderPoint: 15 },
  { id: "p-003", name: "Hass avocados", sku: "PRD-1003", category: "Produce", stock: 11, reorderPoint: 12 },
  { id: "p-004", name: "Whole milk, 1 L", sku: "DAI-2001", category: "Dairy", stock: 28, reorderPoint: 24 },
  { id: "p-005", name: "Greek yogurt, 500 g", sku: "DAI-2002", category: "Dairy", stock: 9, reorderPoint: 18 },
  { id: "p-006", name: "Cheddar, mature 250 g", sku: "DAI-2003", category: "Dairy", stock: 17, reorderPoint: 10 },
  { id: "p-007", name: "Sourdough loaf", sku: "BAK-3001", category: "Bakery", stock: 4, reorderPoint: 8 },
  { id: "p-008", name: "Croissants, pack of 4", sku: "BAK-3002", category: "Bakery", stock: 14, reorderPoint: 10 },
  { id: "p-009", name: "Rolled oats, 1 kg", sku: "PAN-4001", category: "Pantry", stock: 35, reorderPoint: 15 },
  { id: "p-010", name: "Extra virgin olive oil, 500 ml", sku: "PAN-4002", category: "Pantry", stock: 3, reorderPoint: 6 },
  { id: "p-011", name: "Basmati rice, 2 kg", sku: "PAN-4003", category: "Pantry", stock: 21, reorderPoint: 12 },
  { id: "p-012", name: "Dish soap, 750 ml", sku: "HOU-5001", category: "Household", stock: 8, reorderPoint: 10 },
  { id: "p-013", name: "Paper towels, 6 rolls", sku: "HOU-5002", category: "Household", stock: 19, reorderPoint: 10 },
]

const CATEGORIES = Array.from(new Set(PRODUCTS.map((product) => product.category)))

function isBelowReorderPoint(product: Product) {
  return product.stock < product.reorderPoint
}

export default function InventoryLowStockScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)

  const visibleProducts = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === category),
    [category]
  )

  const lowStockCount = PRODUCTS.filter(isBelowReorderPoint).length

  function handleCreateReorderList() {
    if (lowStockCount === 0) {
      toast.info("Nothing to reorder: every product is above its reorder point.")
      return
    }
    toast.success(
      `Reorder list created for ${lowStockCount} ${lowStockCount === 1 ? "product" : "products"}.`
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      {lowStockCount > 0 && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>
            {lowStockCount} {lowStockCount === 1 ? "product is" : "products are"} below their reorder point
          </AlertTitle>
          <AlertDescription>
            Create a reorder list so these items are restocked before they run out.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Inventory</CardTitle>
          <CardDescription>
            Stock levels for every product. Products below their reorder point are flagged.
          </CardDescription>
          <CardAction>
            <Button onClick={handleCreateReorderList}>
              <ClipboardList />
              Create reorder list
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:max-w-xs">
            <label htmlFor="inventory-category" className="text-sm font-medium text-foreground">
              Category
            </label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="inventory-category" className="w-full">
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
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">In stock</TableHead>
                <TableHead className="text-right">Reorder point</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No products in this category.
                  </TableCell>
                </TableRow>
              ) : (
                visibleProducts.map((product) => {
                  const low = isBelowReorderPoint(product)
                  return (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="text-right tabular-nums">{product.stock}</TableCell>
                      <TableCell className="text-right tabular-nums">{product.reorderPoint}</TableCell>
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
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
