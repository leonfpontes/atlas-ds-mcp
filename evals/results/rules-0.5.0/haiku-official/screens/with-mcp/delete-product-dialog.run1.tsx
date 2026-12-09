import { useState } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type Product = {
  id: string
  name: string
  sku: string
  price: number
  stock: number
  salesCount: number
}

const INITIAL_PRODUCTS: Product[] = [
  { id: "p-1", name: "Fernhill Oat Milk 1L", sku: "FM-1001", price: 3.2, stock: 48, salesCount: 412 },
  { id: "p-2", name: "Sourdough Loaf, Whole Spelt", sku: "FM-1002", price: 5.8, stock: 12, salesCount: 186 },
  { id: "p-3", name: "Wild Blueberry Jam 340g", sku: "FM-1007", price: 4.5, stock: 0, salesCount: 64 },
  { id: "p-4", name: "Cold-Pressed Apple Juice 750ml", sku: "FM-1011", price: 4.9, stock: 27, salesCount: 230 },
  { id: "p-5", name: "Free-Range Eggs, Dozen", sku: "FM-1015", price: 6.4, stock: 33, salesCount: 508 },
]

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const count = new Intl.NumberFormat("en-US")

export default function ProductCatalogPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS)
  // The product being deleted stays set while the dialog animates closed,
  // so its name does not disappear mid-transition.
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  function openDelete(product: Product) {
    setPendingDelete(product)
    setDialogOpen(true)
  }

  function confirmDelete() {
    if (!pendingDelete) return
    const removed = pendingDelete
    setProducts((current) => current.filter((p) => p.id !== removed.id))
    setDialogOpen(false)
    toast.success(`${removed.name} was deleted`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Product catalog</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market products available in store and online.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>{products.length} products</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium text-foreground">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                  <TableCell>
                    {product.stock > 0 ? (
                      <span className="text-foreground">{product.stock} in stock</span>
                    ) : (
                      <Badge variant="destructive">Out of stock</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">{currency.format(product.price)}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${product.name}`}
                      onClick={() => openDelete(product)}
                    >
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {pendingDelete?.name}?</DialogTitle>
            <DialogDescription>
              This removes the product from the catalog. Its sales history stays in your reports, with{" "}
              {count.format(pendingDelete?.salesCount ?? 0)} recorded sales.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep product</Button>
            </DialogClose>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </main>
  )
}
