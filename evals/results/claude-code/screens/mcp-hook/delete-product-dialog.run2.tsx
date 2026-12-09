import { useState } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

const PRODUCT = {
  id: "prod_1042",
  name: "Oak Cutting Board",
  salesCount: 318,
}

export default function DeleteProductDialog() {
  const [open, setOpen] = useState(false)
  const [deleted, setDeleted] = useState(false)

  function handleDelete() {
    setOpen(false)
    setDeleted(true)
    toast.success(`${PRODUCT.name} was deleted from the catalog`)
  }

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold text-foreground">Catalog</h1>
          <p className="text-sm text-muted-foreground">
            {deleted
              ? `${PRODUCT.name} has been removed from the catalog.`
              : `${PRODUCT.name} is listed in the catalog.`}
          </p>
        </div>

        {!deleted && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Trash2 />
                Delete product
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete {PRODUCT.name}?</DialogTitle>
                <DialogDescription>
                  This removes {PRODUCT.name} from the catalog. Its sales history
                  stays in your reports, including the {PRODUCT.salesCount} units
                  already sold. This can't be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep product</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleDelete}>
                  Delete product
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}
