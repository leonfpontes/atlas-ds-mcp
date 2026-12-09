import { useEffect, useState, type ChangeEvent } from "react"
import { ArrowLeft, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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

type ProductDraft = {
  name: string
  sku: string
  price: string
  description: string
}

const FIELD_LABELS: Record<keyof ProductDraft, string> = {
  name: "product name",
  sku: "SKU",
  price: "price",
  description: "description",
}

const SAVED_PRODUCT: ProductDraft = {
  name: "Organic Honeycrisp apples, 1 kg",
  sku: "FM-APL-0142",
  price: "4.80",
  description: "Crisp, sweet apples from the Fernhill orchard. Picked in October.",
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("")
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
}

export default function ProductEditorLeaveGuard() {
  const [saved, setSaved] = useState<ProductDraft>(SAVED_PRODUCT)
  const [draft, setDraft] = useState<ProductDraft>(SAVED_PRODUCT)
  const [leaveOpen, setLeaveOpen] = useState(false)

  const changedFields = (Object.keys(draft) as (keyof ProductDraft)[]).filter(
    (key) => draft[key] !== saved[key]
  )
  const isDirty = changedFields.length > 0
  const changedLabels = changedFields.map((key) => FIELD_LABELS[key])

  // Browsers show their own confirmation when the tab is closed or reloaded.
  useEffect(() => {
    if (!isDirty) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [isDirty])

  // Swap for your router's navigate call.
  const navigateToProducts = () => {
    toast("Back to products")
  }

  const requestLeave = () => {
    if (isDirty) {
      setLeaveOpen(true)
    } else {
      navigateToProducts()
    }
  }

  const saveAndLeave = () => {
    setSaved(draft)
    setLeaveOpen(false)
    toast.success("Product saved")
    navigateToProducts()
  }

  const discardAndLeave = () => {
    setDraft(saved)
    setLeaveOpen(false)
    navigateToProducts()
  }

  const saveProduct = () => {
    setSaved(draft)
    toast.success("Product saved")
  }

  const updateField =
    (key: keyof ProductDraft) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value
      setDraft((current) => ({ ...current, [key]: value }))
    }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Button variant="ghost" className="-ml-3 w-fit" onClick={requestLeave}>
            <ArrowLeft />
            Back to products
          </Button>
          <h1 className="text-2xl font-semibold">Edit product</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market catalogue</p>
        </div>
        {isDirty ? (
          <p className="flex items-center gap-2 text-sm font-medium text-warning">
            <TriangleAlert className="size-4" aria-hidden="true" />
            Unsaved changes
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">All changes saved</p>
        )}
      </header>

      <section className="flex flex-col gap-5 rounded-md border border-border bg-card p-6 text-card-foreground">
        <div className="flex flex-col gap-2">
          <label htmlFor="product-name" className="text-sm font-medium">
            Product name
          </label>
          <Input id="product-name" value={draft.name} onChange={updateField("name")} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="product-sku" className="text-sm font-medium">
              SKU
            </label>
            <Input id="product-sku" value={draft.sku} onChange={updateField("sku")} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="product-price" className="text-sm font-medium">
              Price (USD)
            </label>
            <Input
              id="product-price"
              type="text"
              inputMode="decimal"
              value={draft.price}
              onChange={updateField("price")}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="product-description" className="text-sm font-medium">
            Description
          </label>
          <Textarea
            id="product-description"
            aria-describedby="product-description-hint"
            value={draft.description}
            onChange={updateField("description")}
          />
          <p id="product-description-hint" className="text-sm text-muted-foreground">
            Shown to customers on the product page.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-border pt-5">
          <Button onClick={saveProduct} disabled={!isDirty}>
            Save product
          </Button>
        </div>
      </section>

      <Dialog open={leaveOpen} onOpenChange={setLeaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave without saving?</DialogTitle>
            <DialogDescription>
              You have unsaved changes to the {joinList(changedLabels)}. If you leave now,
              these changes are lost.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep editing</Button>
            </DialogClose>
            <Button variant="destructive" onClick={discardAndLeave}>
              Discard changes
            </Button>
            <Button onClick={saveAndLeave}>Save and leave</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </main>
  )
}
