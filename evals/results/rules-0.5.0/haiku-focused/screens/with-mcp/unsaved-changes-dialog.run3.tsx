import { useState } from "react"
import { ArrowLeft } from "lucide-react"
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

const PRODUCT = {
  name: "Oat Milk 1L",
  sku: "DRY-0412",
}

const UNSAVED_CHANGES = [
  { field: "Price", from: "$3.49", to: "$3.79" },
  { field: "Stock on hand", from: "42", to: "36" },
  { field: "Description", from: "Barista blend", to: "Barista blend, unsweetened" },
]

export default function UnsavedChangesDialogScreen() {
  const [open, setOpen] = useState(false)

  const handleSaveAndLeave = () => {
    setOpen(false)
    toast.success(`${PRODUCT.name} saved`)
  }

  const handleDiscard = () => {
    setOpen(false)
    toast(`Changes to ${PRODUCT.name} were discarded`)
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">{PRODUCT.name}</h1>
          <p className="text-sm text-muted-foreground">SKU {PRODUCT.sku}</p>
        </div>
        <Button variant="outline" onClick={() => setOpen(true)}>
          <ArrowLeft />
          Back to products
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave with unsaved changes?</DialogTitle>
            <DialogDescription>
              {UNSAVED_CHANGES.length} changes to {PRODUCT.name} have not been saved. Discarding
              them cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <ul className="flex flex-col divide-y divide-border rounded-md border border-border text-sm">
            {UNSAVED_CHANGES.map((change) => (
              <li key={change.field} className="flex flex-col gap-1 p-3">
                <span className="font-medium text-foreground">{change.field}</span>
                <span className="text-muted-foreground">
                  {change.from} to {change.to}
                </span>
              </li>
            ))}
          </ul>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep editing</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDiscard}>
              Discard changes
            </Button>
            <Button onClick={handleSaveAndLeave}>Save and leave</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
