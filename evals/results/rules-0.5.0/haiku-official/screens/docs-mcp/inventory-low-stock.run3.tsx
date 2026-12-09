import { useMemo, useState } from "react"
import { CircleCheck, PackagePlus, PackageX, TriangleAlert } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"

type Product = {
  id: string
  sku: string
  name: string
  category: string
  stock: number
  reorderPoint: number
}

type StockStatus = "in-stock" | "low" | "out"

const ALL_CATEGORIES = "all"

const CATEGORIES = ["Bakery", "Beverages", "Dairy", "Pantry", "Produce"] as const

const PRODUCTS: Product[] = [
  { id: "p-1", sku: "BKY-001", name: "Sourdough loaf", category: "Bakery", stock: 14, reorderPoint: 10 },
  { id: "p-2", sku: "BKY-014", name: "Croissant, butter", category: "Bakery", stock: 3, reorderPoint: 12 },
  { id: "p-3", sku: "BEV-022", name: "Oat milk, 1 L", category: "Beverages", stock: 0, reorderPoint: 8 },
  { id: "p-4", sku: "BEV-031", name: "Sparkling water, 6 pack", category: "Beverages", stock: 27, reorderPoint: 10 },
  { id: "p-5", sku: "DRY-007", name: "Whole milk, 2 L", category: "Dairy", stock: 6, reorderPoint: 9 },
  { id: "p-6", sku: "DRY-019", name: "Aged cheddar, 200 g", category: "Dairy", stock: 22, reorderPoint: 8 },
  { id: "p-7", sku: "PAN-003", name: "Olive oil, extra virgin", category: "Pantry", stock: 9, reorderPoint: 6 },
  { id: "p-8", sku: "PAN-011", name: "Basmati rice, 1 kg", category: "Pantry", stock: 4, reorderPoint: 5 },
  { id: "p-9", sku: "PRD-008", name: "Baby spinach, 150 g", category: "Produce", stock: 11, reorderPoint: 15 },
  { id: "p-10", sku: "PRD-013", name: "Hass avocado", category: "Produce", stock: 40, reorderPoint: 20 },
]

function getStockStatus(product: Product): StockStatus {
  if (product.stock === 0) return "out"
  if (product.stock < product.reorderPoint) return "low"
  return "in-stock"
}

function StatusBadge({ status }: { status: StockStatus }) {
  if (status === "out") {
    return (
      <Badge variant="destructive">
        <PackageX className="size-3.5" aria-hidden="true" />
        Out of stock
      </Badge>
    )
  }
  if (status === "low") {
    return (
      <Badge variant="warning">
        <TriangleAlert className="size-3.5" aria-hidden="true" />
        Below reorder point
      </Badge>
    )
  }
  return (
    <Badge variant="success">
      <CircleCheck className="size-3.5" aria-hidden="true" />
      In stock
    </Badge>
  )
}

export default function InventoryScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)

  const visibleProducts = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === category),
    [category]
  )

  const lowStockCount = useMemo(
    () => PRODUCTS.filter((product) => getStockStatus(product) !== "in-stock").length,
    []
  )

  function handleReorder(product: Product) {
    toast.success(`Reorder requested for ${product.name}`, {
      description: `${product.sku} is at or below its reorder point.`,
    })
  }

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
        </header>

        {lowStockCount > 0 ? (
          <Alert variant="warning">
            <TriangleAlert />
            <AlertTitle>
              {lowStockCount} {lowStockCount === 1 ? "item is" : "items are"} below reorder point
            </AlertTitle>
            <AlertDescription>
              Reorder these products before the next delivery window.
            </AlertDescription>
          </Alert>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Products</CardTitle>
            <CardDescription>
              {visibleProducts.length} of {PRODUCTS.length} products shown
            </CardDescription>
            <CardAction>
              <div className="flex items-center gap-2">
                <label htmlFor="inventory-category" className="text-sm text-muted-foreground">
                  Category
                </label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="inventory-category" className="w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
                    {CATEGORIES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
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
                  <TableHead className="text-right">In stock</TableHead>
                  <TableHead className="text-right">Reorder point</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No products in this category.
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleProducts.map((product) => {
                    const status = getStockStatus(product)
                    return (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{product.name}</span>
                            <span className="text-sm text-muted-foreground">{product.sku}</span>
                          </div>
                        </TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell className="text-right tabular-nums">{product.stock}</TableCell>
                        <TableCell className="text-right tabular-nums">{product.reorderPoint}</TableCell>
                        <TableCell>
                          <StatusBadge status={status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {status !== "in-stock" ? (
                            <Button
                              variant="outline"
                              size="default"
                              onClick={() => handleReorder(product)}
                            >
                              <PackagePlus />
                              Reorder {product.name}
                            </Button>
                          ) : null}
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
      <Toaster />
    </main>
  )
}
