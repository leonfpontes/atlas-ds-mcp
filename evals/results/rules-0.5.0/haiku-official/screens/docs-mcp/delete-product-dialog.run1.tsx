import { useState } from "react"
import { CircleCheck, CircleX, Trash2, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  price: number
  stock: number
  salesCount: number
}

const INITIAL_PRODUCTS: Product[] = [
  { id: "p-1001", name: "Hazelnut granola, 500 g", sku: "GRN-500-HZ", price: 6.5, stock: 48, salesCount: 312 },
  { id: "p-1002", name: "Organic oat milk, 1 L", sku: "OAT-1000-ORG", price: 2.29, stock: 6, salesCount: 904 },
  { id: "p-1003", name: "Sourdough loaf, sliced", sku: "BRD-SRD-01", price: 4.8, stock: 0, salesCount: 187 },
  { id: "p-1004", name: "Wildflower honey, 340 g", sku: "HNY-340-WF", price: 7.9, stock: 22, salesCount: 56 },
  { id: "p-1005", name: "Cold-pressed apple juice, 750 ml", sku: "JCE-750-APL", price: 3.6, stock: 15, salesCount: 431 },
]

const STOCK_BADGE = {
  "in-stock": { label: "In stock", variant: "success", icon: CircleCheck },
  "low-stock": { label: "Low stock", variant: "warning", icon: TriangleAlert },
  "out-of-stock": { label: "Out of stock", variant: "destructive", icon: CircleX },
} as const

const LOW_STOCK_THRESHOLD = 10

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function stockStatus(stock: number): keyof typeof STOCK_BADGE {
  if (stock === 0) return "out-of-stock"
  if (stock <= LOW_STOCK_THRESHOLD) return "low-stock"
  return "in-stock"
}

function salesLabel(count: number) {
  return count === 1 ? "1 sale" : `${count.toLocaleString("en-US")} sales`
}

export default function ProductCatalogPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS)
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null)

  const confirmDelete = () => {
    if (!pendingDelete) return
    const removed = pendingDelete
    setProducts((prev) => prev.filter((product) => product.id !== removed.id))
    setPendingDelete(null)
    toast.success(`${removed.name} deleted from the catalog`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Catalog</h1>
        <p className="text-sm text-muted-foreground">
          {products.length} {products.length === 1 ? "product" : "products"} at Fernhill Market
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>Stock, price and sales for each product in the catalog.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Sales</TableHead>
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
                products.map((product) => {
                  const status = stockStatus(product.stock)
                  const badge = STOCK_BADGE[status]
                  const StatusIcon = badge.icon
                  return (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                      <TableCell>
                        <Badge variant={badge.variant}>
                          <StatusIcon />
                          {badge.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{currency.format(product.price)}</TableCell>
                      <TableCell className="text-right">{salesLabel(product.salesCount)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => setPendingDelete(product)}
                        >
                          <Trash2 className="text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {pendingDelete?.name ?? "this product"}?</DialogTitle>
            <DialogDescription>
              {pendingDelete
                ? `${pendingDelete.name} (${pendingDelete.sku}) is removed from the catalog. Its sales history stays: the ${salesLabel(
                    pendingDelete.salesCount,
                  )} already recorded remain in your reports.`
                : "This product is removed from the catalog. Its sales history stays."}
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
