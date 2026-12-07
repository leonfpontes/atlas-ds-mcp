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
  DialogTrigger,
} from "@/components/ui/dialog"

const STORE_NAME = "Fernhill Market"

const PRODUCT = {
  id: "prd_1042",
  name: "Wildflower Honey 500 g",
  salesCount: 318,
}

export default function DeleteProductDialog() {
  const [open, setOpen] = useState(false)

  function handleDelete() {
    // The delete request for PRODUCT.id would go here.
    setOpen(false)
    toast.success(`Deleted ${PRODUCT.name} from ${STORE_NAME}`)
  }

  return (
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
            {PRODUCT.name} will be removed from the {STORE_NAME} catalog. Its
            sales history stays: the {PRODUCT.salesCount} past sales of this
            product remain in your reports.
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
