import { useState } from "react"
import { Package, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  price: number
  stock: number
  unitsSold: number
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "p-1001",
    name: "Organic Honeycrisp Apples",
    sku: "FM-PRD-1001",
    price: 4.99,
    stock: 128,
    unitsSold: 842,
  },
  {
    id: "p-1002",
    name: "Stone-Ground Whole Wheat Flour",
    sku: "FM-PRD-1002",
    price: 6.49,
    stock: 56,
    unitsSold: 310,
  },
  {
    id: "p-1003",
    name: "Wildflower Honey, 500 g",
    sku: "FM-PRD-1003",
    price: 11.25,
    stock: 0,
    unitsSold: 207,
  },
  {
    id: "p-1004",
    name: "Cold-Pressed Olive Oil",
    sku: "FM-PRD-1004",
    price: 14.0,
    stock: 42,
    unitsSold: 95,
  },
  {
    id: "p-1005",
    name: "Heirloom Tomato Seeds",
    sku: "FM-PRD-1005",
    price: 3.5,
    stock: 300,
    unitsSold: 18,
  },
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
    toast.success(`"${removed.name}" was deleted from the catalog.`)
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <header className="flex items-center gap-3">
        <Package className="size-6 text-muted-foreground" aria-hidden="true" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Fernhill Market
          </h1>
          <p className="text-sm text-muted-foreground">
            Product catalog · {products.length} products
          </p>
        </div>
      </header>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Units sold</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-muted-foreground"
                >
                  No products in the catalog.
                </TableCell>
              </TableRow>
            )}
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium text-foreground">
                  {product.name}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {product.sku}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {currency.format(product.price)}
                </TableCell>
                <TableCell className="text-right">
                  {product.stock === 0 ? (
                    <Badge variant="secondary">Out of stock</Badge>
                  ) : (
                    <span className="tabular-nums">{product.stock}</span>
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {product.unitsSold.toLocaleString("en-US")}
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
              Delete "{pendingDelete?.name}"?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This removes the product from the catalog so it can no longer be
              sold. Its sales history will stay in your reports, including the{" "}
              {pendingDelete?.unitsSold.toLocaleString("en-US") ?? 0} units
              already sold. This action cannot be undone.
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
    </div>
  )
}
