import { useState } from "react"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import { Toaster } from "@/components/ui/sonner"

const PRODUCT_NAME = "Organic Honeycrisp Apples, 3 lb bag"

const UNSAVED_FIELDS = [
  "Price: $4.29 → $3.99",
  "Stock count: 120 → 84",
  "Description",
]

export default function UnsavedChangesScreen() {
  const [open, setOpen] = useState(false)

  const handleSave = () => {
    setOpen(false)
    toast.success("Product saved")
  }

  const handleDiscard = () => {
    setOpen(false)
    toast("Changes discarded")
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <div>
          <Button variant="ghost" onClick={() => setOpen(true)}>
            <ArrowLeft />
            Back to products
          </Button>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Leave with unsaved changes?</DialogTitle>
              <DialogDescription>
                {PRODUCT_NAME} has edits that are not saved yet. If you leave
                now, these changes are lost.
              </DialogDescription>
            </DialogHeader>

            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
              {UNSAVED_FIELDS.map((field) => (
                <li key={field}>{field}</li>
              ))}
            </ul>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Keep editing</Button>
              </DialogClose>
              <Button variant="destructive" onClick={handleDiscard}>
                Discard changes
              </Button>
              <Button onClick={handleSave}>Save and leave</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Toaster />
      </div>
    </div>
  )
}
