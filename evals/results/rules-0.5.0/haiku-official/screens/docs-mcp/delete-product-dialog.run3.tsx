import { useState } from "react"
import { Trash2, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
  name: string
  sku: string
  price: string
  stock: number
  salesCount: number
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "p-1001",
    name: "Ceylon breakfast tea",
    sku: "TEA-CBT-250",
    price: "$6.50",
    stock: 84,
    salesCount: 312,
  },
  {
    id: "p-1002",
    name: "Wildflower honey, 340 g",
    sku: "HNY-WF-340",
    price: "$9.00",
    stock: 27,
    salesCount: 146,
  },
  {
    id: "p-1003",
    name: "Stone-ground oat flour",
    sku: "FLR-OAT-1KG",
    price: "$4.75",
    stock: 0,
    salesCount: 58,
  },
  {
    id: "p-1004",
    name: "Cold-pressed apple juice",
    sku: "JCE-APL-1L",
    price: "$3.20",
    stock: 41,
    salesCount: 205,
  },
]

export default function ProductCatalogPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)

  const handleConfirmDelete = () => {
    if (!productToDelete) return
    const deleted = productToDelete
    setProducts((current) => current.filter((p) => p.id !== deleted.id))
    setProductToDelete(null)
    toast.success(`${deleted.name} deleted`)
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground">Product catalog</h1>
        <p className="text-sm text-muted-foreground">
          Fernhill Market · {products.length} products
        </p>
      </header>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Stock</TableHead>
            <TableHead className="w-12">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell className="font-medium text-foreground">
                {product.name}
              </TableCell>
              <TableCell className="text-muted-foreground">{product.sku}</TableCell>
              <TableCell className="text-right">{product.price}</TableCell>
              <TableCell className="text-right">{product.stock}</TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${product.name}`}
                  onClick={() => setProductToDelete(product)}
                >
                  <Trash2 />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog
        open={productToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setProductToDelete(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {productToDelete?.name}?</DialogTitle>
            <DialogDescription>
              This removes the product from the catalog. Its sales history stays
              in your reports.
            </DialogDescription>
          </DialogHeader>

          {productToDelete && (
            <Alert variant="warning">
              <TriangleAlert />
              <AlertTitle>Sales history stays</AlertTitle>
              <AlertDescription>
                {productToDelete.salesCount} past sales of{" "}
                {productToDelete.name} stay in your reports. Only the catalog
                entry ({productToDelete.sku}) is removed.
              </AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep product</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </main>
  )
}
