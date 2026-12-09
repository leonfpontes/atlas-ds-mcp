import { useState } from "react"
import { TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Toaster } from "@/components/ui/sonner"

const PRODUCT = {
  name: "Oat milk, barista edition",
  sku: "FM-DAI-0218",
}

const UNSAVED_CHANGES = [
  { field: "Price", from: "$3.49", to: "$3.19" },
  { field: "Stock on hand", from: "120", to: "96" },
  { field: "Shelf label", from: "Dairy aisle", to: "Chilled, aisle 4" },
]

export default function ProductEditorUnsavedChangesScreen() {
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)

  const changeCount = UNSAVED_CHANGES.length
  const changeWord = changeCount === 1 ? "change" : "changes"

  function handleSaveAndLeave() {
    setSaved(true)
    setOpen(false)
    toast.success(`${PRODUCT.name} saved`, {
      description: "Your changes are live. Returning to products.",
    })
  }

  function handleDiscard() {
    setOpen(false)
    toast(`Changes to ${PRODUCT.name} discarded`, {
      description: "The product keeps its last saved values.",
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Products</p>
        <h1 className="text-2xl font-semibold text-foreground">{PRODUCT.name}</h1>
        <p className="text-sm text-muted-foreground">SKU {PRODUCT.sku}</p>
      </header>

      <section className="flex flex-col gap-3 rounded-md border border-border p-4">
        <h2 className="text-base font-medium text-foreground">Editing</h2>
        <p className="text-sm text-muted-foreground">
          {saved
            ? "All changes are saved."
            : `${changeCount} ${changeWord} not saved yet.`}
        </p>
        <div>
          <Button variant="outline" onClick={() => setOpen(true)}>
            Back to products
          </Button>
        </div>
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-2">
              <TriangleAlert className="size-5 text-destructive" aria-hidden="true" />
              <DialogTitle>Leave with unsaved changes?</DialogTitle>
            </div>
            <DialogDescription>
              {`${changeCount} ${changeWord} to ${PRODUCT.name} will be lost if you leave without saving.`}
            </DialogDescription>
          </DialogHeader>

          <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
            {UNSAVED_CHANGES.map((change) => (
              <li
                key={change.field}
                className="flex flex-col gap-0.5 px-3 py-2 text-sm"
              >
                <span className="font-medium text-foreground">{change.field}</span>
                <span className="text-muted-foreground">
                  <span className="line-through">{change.from}</span>
                  {" → "}
                  <span className="text-foreground">{change.to}</span>
                </span>
              </li>
            ))}
          </ul>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Keep editing
            </Button>
            <Button variant="destructive" onClick={handleDiscard}>
              Discard changes
            </Button>
            <Button onClick={handleSaveAndLeave}>Save and leave</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </main>
  )
}
