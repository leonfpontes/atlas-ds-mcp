import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const SAVED_PRODUCT = {
  name: "Organic Honeycrisp Apples",
  description: "Crisp, sweet apples from the Fernhill orchard. Sold by the bag, 2 lb.",
}

export default function ProductEditorLeaveDialog() {
  const [savedProduct, setSavedProduct] = useState(SAVED_PRODUCT)
  const [draft, setDraft] = useState(SAVED_PRODUCT)
  const [leaveOpen, setLeaveOpen] = useState(false)

  const hasUnsavedChanges =
    draft.name !== savedProduct.name || draft.description !== savedProduct.description

  const handleBack = () => {
    if (hasUnsavedChanges) {
      setLeaveOpen(true)
      return
    }
    toast("Back to products")
  }

  const handleSaveAndLeave = () => {
    setSavedProduct(draft)
    setLeaveOpen(false)
    toast.success("Product saved", {
      description: `${draft.name} is up to date.`,
    })
  }

  const handleDiscardAndLeave = () => {
    setDraft(savedProduct)
    setLeaveOpen(false)
    toast("Changes discarded", {
      description: `Edits to ${savedProduct.name} were not saved.`,
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" onClick={handleBack}>
          <ArrowLeft />
          Back to products
        </Button>
        {hasUnsavedChanges ? (
          <span className="text-sm text-muted-foreground">Unsaved changes</span>
        ) : null}
      </div>

      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Edit product</h1>

        <div className="flex flex-col gap-2">
          <label htmlFor="product-name" className="text-sm font-medium">
            Product name
          </label>
          <Input
            id="product-name"
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="product-description" className="text-sm font-medium">
            Description
          </label>
          <Textarea
            id="product-description"
            value={draft.description}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
          />
        </div>
      </div>

      <Dialog open={leaveOpen} onOpenChange={setLeaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave without saving your changes?</DialogTitle>
            <DialogDescription>
              Your edits to {savedProduct.name} will be lost if you leave now.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setLeaveOpen(false)}>
              Keep editing
            </Button>
            <Button variant="destructive" onClick={handleDiscardAndLeave}>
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
