import { useState } from "react"
import { Trash2, Package } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

type Product = {
  id: string
  name: string
  sku: string
  price: number
  stock: number
  salesCount: number
}

const INITIAL_PRODUCTS: Product[] = [
  { id: "p-1001", name: "Organic Honeycrisp Apples", sku: "PRD-1001", price: 4.99, stock: 84, salesCount: 312 },
  { id: "p-1002", name: "Stone-Ground Whole Wheat Flour", sku: "PRD-1002", price: 6.25, stock: 40, salesCount: 128 },
  { id: "p-1003", name: "Wildflower Honey, 12 oz", sku: "PRD-1003", price: 8.5, stock: 0, salesCount: 205 },
  { id: "p-1004", name: "Free-Range Brown Eggs (dozen)", sku: "PRD-1004", price: 5.75, stock: 62, salesCount: 448 },
  { id: "p-1005", name: "Cold-Pressed Olive Oil, 500 ml", sku: "PRD-1005", price: 12.4, stock: 19, salesCount: 74 },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function ProductCatalogScreen() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS)
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null)

  const handleConfirmDelete = () => {
    if (!pendingDelete) return
    const removed = pendingDelete
    setProducts((current) => current.filter((p) => p.id !== removed.id))
    setPendingDelete(null)
    toast.success(`"${removed.name}" was removed from the catalog.`)
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Product catalog</h1>
          <p className="text-sm text-muted-foreground">
            Manage what Fernhill Market sells.
          </p>
        </div>
        <Badge variant="secondary">
          {products.length} {products.length === 1 ? "product" : "products"}
        </Badge>
      </header>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Sales</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  <Package className="mx-auto mb-2 size-6" aria-hidden="true" />
                  No products in the catalog.
                </TableCell>
              </TableRow>
            )}
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium text-foreground">{product.name}</TableCell>
                <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {currency.format(product.price)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {product.stock === 0 ? (
                    <Badge variant="outline">Out of stock</Badge>
                  ) : (
                    product.stock
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums text-muted-foreground">
                  {product.salesCount.toLocaleString("en-US")}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${product.name}`}
                    onClick={() => setPendingDelete(product)}
                  >
                    <Trash2 className="size-4 text-destructive" aria-hidden="true" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete “{pendingDelete?.name}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This removes the product from the catalog so it can no longer be
              sold. Its sales history ({pendingDelete?.salesCount.toLocaleString("en-US") ?? 0}{" "}
              recorded sales) will be kept in your reports.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
