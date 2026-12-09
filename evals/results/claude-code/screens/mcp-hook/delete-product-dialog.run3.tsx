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
  name: "Fernhill Wildflower Honey, 350 g",
}

export default function DeleteProductDialog() {
  const [open, setOpen] = useState(false)

  function handleDelete() {
    // Example only: the real delete request goes here.
    setOpen(false)
    toast.success(`${PRODUCT.name} was deleted from the catalog.`)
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
            This removes the product from the catalog. Its sales history stays
            in your reports and order records. This can't be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Keep product</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 />
            Delete product
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
