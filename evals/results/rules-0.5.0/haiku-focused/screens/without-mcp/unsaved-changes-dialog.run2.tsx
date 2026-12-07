import { useEffect, useState } from "react"
import { AlertTriangle, ArrowLeft, Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type ProductForm = {
  name: string
  sku: string
  price: string
  stock: string
}

type EditableField = Exclude<keyof ProductForm, "sku">

const INITIAL_PRODUCT: ProductForm = {
  name: "Heirloom Tomatoes",
  sku: "FH-PRD-0142",
  price: "4.50",
  stock: "38",
}

const EDITABLE_FIELDS: { key: EditableField; label: string; type: string }[] = [
  { key: "name", label: "Product name", type: "text" },
  { key: "price", label: "Price (USD)", type: "text" },
  { key: "stock", label: "Stock on hand", type: "text" },
]

const NAV_TARGETS = ["Products", "Inventory"] as const

function saveProduct(product: ProductForm): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (product.name.trim().length === 0) {
        reject(new Error("Product name is required."))
        return
      }
      resolve()
    }, 900)
  })
}

export default function ProductEditorLeaveGuard() {
  const [savedProduct, setSavedProduct] = useState<ProductForm>(INITIAL_PRODUCT)
  const [draft, setDraft] = useState<ProductForm>(INITIAL_PRODUCT)
  const [pendingDestination, setPendingDestination] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [currentView, setCurrentView] = useState<string>("Product editor")

  const changedFields = EDITABLE_FIELDS.filter(
    (field) => draft[field.key] !== savedProduct[field.key]
  )
  const isDirty = changedFields.length > 0
  const dialogOpen = pendingDestination !== null

  // Warn on tab close or reload while there are unsaved changes.
  useEffect(() => {
    if (!isDirty) return

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [isDirty])

  const navigateTo = (destination: string) => {
    setCurrentView(destination)
    setPendingDestination(null)
  }

  const requestLeave = (destination: string) => {
    if (!isDirty) {
      navigateTo(destination)
      return
    }
    setPendingDestination(destination)
  }

  const updateField = (key: EditableField, value: string) => {
    setDraft((previous) => ({ ...previous, [key]: value }))
  }

  const handleDiscard = () => {
    if (!pendingDestination) return
    setDraft(savedProduct)
    toast.message("Unsaved changes discarded")
    navigateTo(pendingDestination)
  }

  const handleSaveAndLeave = async (event: React.MouseEvent<HTMLButtonElement>) => {
    // Keep the dialog mounted until the save resolves.
    event.preventDefault()
    if (!pendingDestination) return

    setIsSaving(true)
    try {
      await saveProduct(draft)
      setSavedProduct(draft)
      toast.success("Product saved")
      navigateTo(pendingDestination)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Save failed."
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDialogOpenChange = (open: boolean) => {
    // Escape or overlay click means "stay on the page".
    if (!open && !isSaving) {
      setPendingDestination(null)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-6 py-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Fernhill Market · {currentView}</p>
            <h1 className="text-2xl font-semibold tracking-tight">Edit product</h1>
          </div>
          <div className="flex items-center gap-2">
            {NAV_TARGETS.map((target) => (
              <Button
                key={target}
                variant="ghost"
                size="sm"
                onClick={() => requestLeave(target)}
              >
                {target === "Products" && <ArrowLeft className="size-4" aria-hidden="true" />}
                {target === "Products" ? "Back to products" : target}
              </Button>
            ))}
          </div>
        </header>

        <section className="space-y-6 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
          <div className="space-y-2">
            <Label htmlFor="product-sku">SKU</Label>
            <Input id="product-sku" value={draft.sku} readOnly disabled />
            <p className="text-xs text-muted-foreground">SKUs are assigned by the system and cannot be changed.</p>
          </div>

          {EDITABLE_FIELDS.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={`product-${field.key}`}>{field.label}</Label>
              <Input
                id={`product-${field.key}`}
                type={field.type}
                value={draft[field.key]}
                onChange={(event) => updateField(field.key, event.target.value)}
                disabled={isSaving}
                aria-invalid={field.key === "name" && draft.name.trim().length === 0}
              />
            </div>
          ))}

          <div className="flex items-center justify-between border-t pt-4">
            <p className="text-sm text-muted-foreground" role="status">
              {isDirty
                ? `${changedFields.length} unsaved ${changedFields.length === 1 ? "change" : "changes"}`
                : "All changes saved"}
            </p>
            <Button
              disabled={!isDirty || isSaving}
              onClick={async () => {
                setIsSaving(true)
                try {
                  await saveProduct(draft)
                  setSavedProduct(draft)
                  toast.success("Product saved")
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Save failed.")
                } finally {
                  setIsSaving(false)
                }
              }}
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              Save changes
            </Button>
          </div>
        </section>
      </div>

      <AlertDialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertTriangle className="size-4" aria-hidden="true" />
              </span>
              <AlertDialogTitle>You have unsaved changes</AlertDialogTitle>
            </div>
            <AlertDialogDescription>
              Leaving now will lose the edits below. Save them before you go, or discard them.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <ul className="space-y-2 rounded-md border bg-muted/40 p-3 text-sm">
            {changedFields.map((field) => (
              <li key={field.key} className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-medium">{field.label}:</span>
                <span className="text-muted-foreground line-through">{savedProduct[field.key]}</span>
                <span aria-hidden="true">→</span>
                <span>{draft[field.key] || "(empty)"}</span>
              </li>
            ))}
          </ul>

          <AlertDialogFooter className="gap-2 sm:gap-2">
            <AlertDialogCancel disabled={isSaving}>Keep editing</AlertDialogCancel>
            <Button variant="outline" onClick={handleDiscard} disabled={isSaving}>
              Discard changes
            </Button>
            <AlertDialogAction
              onClick={handleSaveAndLeave}
              disabled={isSaving || draft.name.trim().length === 0}
            >
              {isSaving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {isSaving ? "Saving…" : "Save and leave"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
