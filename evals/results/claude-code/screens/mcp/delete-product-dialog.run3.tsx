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
  id: "prd_1042",
  name: "Wildflower Honey, 500 g",
  sku: "FH-HNY-500",
}

export default function DeleteProductDialog() {
  const [open, setOpen] = useState(false)

  function handleDelete() {
    setOpen(false)
    toast.success(`Deleted ${PRODUCT.name}`, {
      description: `SKU ${PRODUCT.sku} was removed from the catalog. Its sales history was kept.`,
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive">
          <Trash2 />
          Delete product
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {PRODUCT.name}?</DialogTitle>
          <DialogDescription>
            This removes {PRODUCT.name} (SKU {PRODUCT.sku}) from the catalog. Its sales
            history stays in your reports and is not deleted.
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
  )
}
