import { useMemo, useState } from "react"
import { CircleCheck, PackageX, ShoppingCart, TriangleAlert } from "lucide-react"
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
  TableCaption,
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

type StockStatus = "ok" | "low" | "out"

const ALL_CATEGORIES = "all"

const PRODUCTS: Product[] = [
  { id: "p-1001", name: "Sourdough loaf", sku: "BAK-001", category: "Bakery", stock: 14, reorderPoint: 10, unit: "loaves" },
  { id: "p-1002", name: "Croissant (butter)", sku: "BAK-014", category: "Bakery", stock: 3, reorderPoint: 12, unit: "pieces" },
  { id: "p-1003", name: "Whole milk 1 L", sku: "DAI-007", category: "Dairy", stock: 22, reorderPoint: 18, unit: "bottles" },
  { id: "p-1004", name: "Greek yogurt 500 g", sku: "DAI-012", category: "Dairy", stock: 0, reorderPoint: 8, unit: "tubs" },
  { id: "p-1005", name: "Free-range eggs (12)", sku: "DAI-020", category: "Dairy", stock: 9, reorderPoint: 15, unit: "cartons" },
  { id: "p-1006", name: "Gala apples 1 kg", sku: "PRO-003", category: "Produce", stock: 31, reorderPoint: 20, unit: "bags" },
  { id: "p-1007", name: "Baby spinach 200 g", sku: "PRO-011", category: "Produce", stock: 6, reorderPoint: 10, unit: "bags" },
  { id: "p-1008", name: "Basmati rice 2 kg", sku: "PAN-002", category: "Pantry", stock: 40, reorderPoint: 12, unit: "bags" },
  { id: "p-1009", name: "Extra virgin olive oil 750 ml", sku: "PAN-019", category: "Pantry", stock: 7, reorderPoint: 6, unit: "bottles" },
  { id: "p-1010", name: "Oat milk 1 L", sku: "BEV-005", category: "Beverages", stock: 2, reorderPoint: 12, unit: "cartons" },
  { id: "p-1011", name: "Sparkling water 6-pack", sku: "BEV-009", category: "Beverages", stock: 19, reorderPoint: 10, unit: "packs" },
  { id: "p-1012", name: "Dish soap 500 ml", sku: "HOU-004", category: "Household", stock: 0, reorderPoint: 5, unit: "bottles" },
]

const CATEGORIES = Array.from(new Set(PRODUCTS.map((product) => product.category))).sort()

function getStockStatus(product: Product): StockStatus {
  if (product.stock === 0) return "out"
  if (product.stock < product.reorderPoint) return "low"
  return "ok"
}

function StockStatusBadge({ status }: { status: StockStatus }) {
  if (status === "out") {
    return (
      <Badge variant="destructive">
        <PackageX />
        Out of stock
      </Badge>
    )
  }
  if (status === "low") {
    return (
      <Badge variant="warning">
        <TriangleAlert />
        Below reorder point
      </Badge>
    )
  }
  return (
    <Badge variant="success">
      <CircleCheck />
      In stock
    </Badge>
  )
}

export default function InventoryLowStockScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES)

  const rows = useMemo(
    () =>
      PRODUCTS.map((product) => ({ product, status: getStockStatus(product) })),
    []
  )

  const belowReorderCount = rows.filter((row) => row.status !== "ok").length

  const visibleRows = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? rows
        : rows.filter((row) => row.product.category === category),
    [rows, category]
  )

  function requestReorder(product: Product) {
    toast.success(`Reorder requested for ${product.name}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">Inventory</h1>
          <Badge variant="warning">
            <TriangleAlert />
            Example data
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Stock levels for Fernhill Market. Items below their reorder point need a restock.
        </p>
      </header>

      {belowReorderCount > 0 ? (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>
            {belowReorderCount} {belowReorderCount === 1 ? "item is" : "items are"} below reorder point
          </AlertTitle>
          <AlertDescription>
            Request a reorder for the highlighted items before they run out.
          </AlertDescription>
        </Alert>
      ) : null}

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

      <div className="overflow-hidden rounded-md border border-border">
        <Table>
          <TableCaption>
            Showing {visibleRows.length} of {rows.length} products
          </TableCaption>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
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
            {visibleRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No products in this category.
                </TableCell>
              </TableRow>
            ) : (
              visibleRows.map(({ product, status }) => (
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
                    <StockStatusBadge status={status} />
                  </TableCell>
                  <TableCell className="text-right">
                    {status !== "ok" ? (
                      <Button
                        variant="outline"
                        size="default"
                        onClick={() => requestReorder(product)}
                      >
                        <ShoppingCart />
                        Request reorder
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </main>
  )
}
