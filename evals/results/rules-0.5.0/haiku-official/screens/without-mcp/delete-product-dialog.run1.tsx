import { useState } from "react"
import { Trash2, PackageSearch } from "lucide-react"
import { toast } from "sonner"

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
import { Button, buttonVariants } from "@/components/ui/button"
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
  { id: "p-1001", name: "Sourdough Loaf", sku: "BKR-001", price: 6.5, stock: 24, unitsSold: 412 },
  { id: "p-1002", name: "Organic Oat Milk 1L", sku: "DRY-014", price: 2.99, stock: 58, unitsSold: 893 },
  { id: "p-1003", name: "Wild Honey 500g", sku: "PAN-022", price: 9.25, stock: 7, unitsSold: 136 },
  { id: "p-1004", name: "Cold-Pressed Olive Oil", sku: "PAN-031", price: 14.8, stock: 0, unitsSold: 209 },
  { id: "p-1005", name: "Heirloom Tomatoes", sku: "PRD-108", price: 4.1, stock: 36, unitsSold: 540 },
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

    const { name, id } = pendingDelete
    setProducts((current) => current.filter((product) => product.id !== id))
    setPendingDelete(null)
    toast.success(`"${name}" was removed from the catalog.`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex items-center gap-3">
        <PackageSearch className="size-6 text-muted-foreground" aria-hidden="true" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Product catalog</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market · {products.length} products
          </p>
        </div>
      </header>

      <div className="rounded-lg border">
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
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  No products in the catalog.
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {currency.format(product.price)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{product.stock}</TableCell>
                  <TableCell className="text-right tabular-nums">{product.unitsSold}</TableCell>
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
              ))
            )}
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
            <AlertDialogTitle>Delete "{pendingDelete?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the product from the catalog so it can no longer be added to
              new orders. Its sales history will stay in your reports, including the{" "}
              {pendingDelete?.unitsSold ?? 0} units already sold.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={handleConfirmDelete}
            >
              Delete product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
