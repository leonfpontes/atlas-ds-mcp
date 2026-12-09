import { useState } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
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

const PRODUCT = {
  id: "FM-2041",
  name: "Fernhill Wildflower Honey 500 g",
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
    <div className="flex flex-col items-start gap-4 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-foreground">Catalog</h1>
        <p className="text-sm text-muted-foreground">
          {deleted
            ? `${PRODUCT.name} has been removed from the catalog.`
            : `${PRODUCT.name} (${PRODUCT.id})`}
        </p>
      </div>

      {!deleted && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive">
              <Trash2 aria-hidden="true" />
              Delete product
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete {PRODUCT.name}?</DialogTitle>
              <DialogDescription>
                This removes {PRODUCT.name} from the catalog. Its sales history
                stays: the {PRODUCT.salesCount} past orders that include it remain
                in your reports. This can't be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Keep product</Button>
              </DialogClose>
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 aria-hidden="true" />
                Delete product
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
