import { useState } from "react"
import { Trash2, Package, CircleCheck, PencilLine, TriangleAlert, Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
} from "@/components/ui/card"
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

type ProductStatus = "active" | "draft"

type Product = {
  id: string
  name: string
  sku: string
  price: number
  salesCount: number
  status: ProductStatus
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "p-1001",
    name: "Stoneground Wholemeal Flour 1 kg",
    sku: "FLR-1001",
    price: 3.4,
    salesCount: 412,
    status: "active",
  },
  {
    id: "p-1002",
    name: "Cold-Pressed Apple Juice 750 ml",
    sku: "JCE-1002",
    price: 4.2,
    salesCount: 268,
    status: "active",
  },
  {
    id: "p-1003",
    name: "Wild Thyme Honey 340 g",
    sku: "HNY-1003",
    price: 7.9,
    salesCount: 97,
    status: "active",
  },
  {
    id: "p-1004",
    name: "Heirloom Tomato Passata 500 ml",
    sku: "PSV-1004",
    price: 2.85,
    salesCount: 0,
    status: "draft",
  },
  {
    id: "p-1005",
    name: "Fernhill Rolled Oats 500 g",
    sku: "OAT-1005",
    price: 2.6,
    salesCount: 530,
    status: "active",
  },
]

const STATUS_LABEL: Record<ProductStatus, string> = {
  active: "Active",
  draft: "Draft",
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const count = new Intl.NumberFormat("en-US")

export default function ProductCatalogScreen() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS)
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null)

  function confirmDelete() {
    if (!pendingDelete) return
    const removed = pendingDelete
    setProducts((current) => current.filter((p) => p.id !== removed.id))
    setPendingDelete(null)
    toast.success(`${removed.name} was deleted.`, {
      description: "Its sales history is kept in your reports.",
    })
  }

  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-5xl">
        <Card>
          <CardHeader>
            <CardTitle>Product catalog</CardTitle>
            <CardDescription>
              {count.format(products.length)} products in Fernhill Market
            </CardDescription>
            <CardAction>
              <Button>
                <Plus />
                Add product
              </Button>
            </CardAction>
          </CardHeader>

          <CardContent>
            {products.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 text-center">
                <Package className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="font-medium">No products in the catalog</p>
                <p className="text-sm text-muted-foreground">
                  Add a product to start selling it.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Sales</TableHead>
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
                          <Badge variant="success">
                            <CircleCheck />
                            {STATUS_LABEL.active}
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <PencilLine />
                            {STATUS_LABEL.draft}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {currency.format(product.price)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {count.format(product.salesCount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${product.name}`}
                            onClick={() => setPendingDelete(product)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {pendingDelete?.name}?</DialogTitle>
            <DialogDescription>
              This removes the product from the catalog. Its{" "}
              {count.format(pendingDelete?.salesCount ?? 0)} recorded sales stay in your
              sales history and reports.
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-3 rounded-md border border-warning bg-warning-subtle p-3 text-sm text-foreground">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
            <p>
              Deleting a product can't be undone. You'll need to add it again to sell it.
            </p>
          </div>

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
