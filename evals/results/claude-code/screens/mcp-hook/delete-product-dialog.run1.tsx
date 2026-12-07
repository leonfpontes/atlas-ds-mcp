import { useState } from "react"
import { Trash2 } from "lucide-react"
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

type Product = {
  id: string
  name: string
  sku: string
  price: string
}

const PRODUCTS: Product[] = [
  { id: "p-1001", name: "Wild Thyme Honey, 340 g", sku: "FH-HNY-340", price: "$9.50" },
  { id: "p-1002", name: "Cold-Pressed Apple Juice, 1 L", sku: "FH-JCE-1L", price: "$4.25" },
  { id: "p-1003", name: "Stoneground Oat Flour, 1 kg", sku: "FH-FLR-1K", price: "$6.80" },
  { id: "p-1004", name: "Smoked Sea Salt Flakes", sku: "FH-SLT-150", price: "$5.10" },
]

export default function DeleteProductDialog() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  function openDeleteDialog(product: Product) {
    setProductToDelete(product)
    setDialogOpen(true)
  }

  function confirmDelete() {
    if (!productToDelete) return
    const { id, name } = productToDelete
    setProducts((current) => current.filter((product) => product.id !== id))
    setDialogOpen(false)
    toast.success(`${name} deleted`)
  }

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Catalog</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market products</p>
      </header>

      {products.length === 0 ? (
        <p className="text-sm text-muted-foreground">No products in the catalog.</p>
      ) : (
        <ul className="divide-y divide-border rounded-md border border-border">
          {products.map((product) => (
            <li key={product.id} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{product.name}</p>
                <p className="text-sm text-muted-foreground">
                  {product.sku} · {product.price}
                </p>
              </div>
              <Button
                variant="outline"
                size="default"
                aria-label={`Delete ${product.name}`}
                onClick={() => openDeleteDialog(product)}
              >
                <Trash2 aria-hidden="true" />
                Delete
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {productToDelete?.name}?</DialogTitle>
            <DialogDescription>
              {productToDelete?.name} will be removed from the catalog. Its sales history stays in
              your reports and past orders.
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
    </main>
  )
}
