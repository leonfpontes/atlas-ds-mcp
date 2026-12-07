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

type Product = {
  id: string
  name: string
  sku: string
  price: number
  unitsSold: number
  status: "active" | "draft"
}

const INITIAL_PRODUCTS: Product[] = [
  { id: "p-1", name: "Wild Thyme Honey 340 g", sku: "FH-HON-340", price: 9.5, unitsSold: 412, status: "active" },
  { id: "p-2", name: "Cold-Pressed Rapeseed Oil 500 ml", sku: "FH-OIL-500", price: 12.9, unitsSold: 187, status: "active" },
  { id: "p-3", name: "Sourdough Rye Loaf", sku: "FH-BRD-RYE", price: 6.2, unitsSold: 96, status: "draft" },
  { id: "p-4", name: "Heirloom Tomato Passata 700 g", sku: "FH-PAS-700", price: 4.75, unitsSold: 533, status: "active" },
]

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export default function ProductCatalogPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS)
  const [target, setTarget] = useState<Product | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  function askToDelete(product: Product) {
    setTarget(product)
    setDialogOpen(true)
  }

  function deleteTarget() {
    if (!target) return
    setProducts((current) => current.filter((p) => p.id !== target.id))
    toast.success(`${target.name} was removed from the catalog`)
    setDialogOpen(false)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Product catalog</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market products available to shoppers.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>
            {products.length} {products.length === 1 ? "product" : "products"} in the catalog
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Units sold</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                  <TableCell>
                    {product.status === "active" ? (
                      <Badge variant="success">Active</Badge>
                    ) : (
                      <Badge variant="outline">Draft</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">{currency.format(product.price)}</TableCell>
                  <TableCell className="text-right">{product.unitsSold.toLocaleString("en-US")}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${product.name}`}
                      onClick={() => askToDelete(product)}
                    >
                      <Trash2 className="text-destructive" />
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
            <DialogTitle>Delete {target?.name}?</DialogTitle>
            <DialogDescription>
              {target?.name} will be removed from the catalog and shoppers can no longer buy it. Its sales
              history stays in your reports and order records. This can't be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep product</Button>
            </DialogClose>
            <Button variant="destructive" onClick={deleteTarget}>
              Delete product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
