import { useState } from "react"
import { toast } from "sonner"
import { TriangleAlert } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"

type PendingChange = {
  field: string
  saved: string
  edited: string
}

const PRODUCT = {
  name: "Organic Honeycrumb Granola",
  sku: "FM-GRN-0412",
}

const PENDING_CHANGES: PendingChange[] = [
  { field: "Price", saved: "$6.49", edited: "$5.99" },
  { field: "Shelf label", saved: "Pantry", edited: "Breakfast" },
  { field: "Description", saved: "Oats, honey and almonds.", edited: "Oats, honey, almonds and dried cherries." },
]

export default function UnsavedChangesDialogScreen() {
  const [open, setOpen] = useState(false)

  const handleDiscard = () => {
    setOpen(false)
    toast("Changes discarded", {
      description: `Edits to ${PRODUCT.name} were not saved.`,
    })
  }

  const handleSaveAndLeave = () => {
    setOpen(false)
    toast.success("Product saved", {
      description: `${PRODUCT.name} (${PRODUCT.sku}) is up to date.`,
    })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Products / {PRODUCT.sku}</p>
          <h1 className="text-2xl font-semibold">{PRODUCT.name}</h1>
        </header>

        <section className="rounded-md border border-border bg-card p-4 text-card-foreground">
          <p className="text-sm text-muted-foreground">
            You have {PENDING_CHANGES.length} unsaved changes on this product.
          </p>
          <div className="mt-4 flex justify-end">
            <Button variant="outline" onClick={() => setOpen(true)}>
              Back to products
            </Button>
          </div>
        </section>

        <Toaster />

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-destructive-subtle text-destructive">
                  <TriangleAlert className="size-5" aria-hidden="true" />
                </span>
                <DialogTitle>Leave without saving changes?</DialogTitle>
              </div>
              <DialogDescription>
                Your edits to {PRODUCT.name} will be lost if you leave now. Save them first, or discard them.
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-md border border-border">
              <ul className="divide-y divide-border">
                {PENDING_CHANGES.map((change) => (
                  <li key={change.field} className="flex flex-col gap-1 p-3 text-sm">
                    <span className="font-medium">{change.field}</span>
                    <span className="text-muted-foreground">
                      <span className="line-through">{change.saved}</span>
                      <span className="mx-2" aria-hidden="true">→</span>
                      <span className="text-foreground">{change.edited}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <DialogFooter className="gap-2 sm:justify-between">
              <DialogClose asChild>
                <Button variant="outline">Keep editing</Button>
              </DialogClose>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button variant="destructive" onClick={handleDiscard}>
                  Discard changes
                </Button>
                <Button onClick={handleSaveAndLeave}>Save and leave</Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
