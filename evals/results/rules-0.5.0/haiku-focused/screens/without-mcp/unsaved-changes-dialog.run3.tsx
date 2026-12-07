import { useEffect, useMemo, useState } from "react"
import { AlertTriangle, ArrowLeft, ListOrdered, Package, Save, Settings } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

type Product = {
  name: string
  sku: string
  price: string
  stock: string
  description: string
}

type Destination = "product-list" | "orders" | "settings"
type View = "editor" | Destination

const INITIAL_PRODUCT: Product = {
  name: "Organic Honeycrisp Apples",
  sku: "FH-PRD-10422",
  price: "4.99",
  stock: "120",
  description: "Crisp, sweet apples grown in the Fernhill orchard. Sold by the pound.",
}

const DESTINATIONS: { id: Destination; label: string; icon: typeof Package }[] = [
  { id: "product-list", label: "Product list", icon: Package },
  { id: "orders", label: "Orders", icon: ListOrdered },
  { id: "settings", label: "Settings", icon: Settings },
]

const SAVE_DELAY_MS = 800

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function ProductEditorScreen() {
  const [baseline, setBaseline] = useState<Product>(INITIAL_PRODUCT)
  const [draft, setDraft] = useState<Product>(INITIAL_PRODUCT)
  const [view, setView] = useState<View>("editor")
  const [pendingTarget, setPendingTarget] = useState<Destination | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const isDirty = useMemo(
    () => (Object.keys(draft) as (keyof Product)[]).some((key) => draft[key] !== baseline[key]),
    [draft, baseline],
  )

  // Warn on tab close or reload while there are unsaved edits.
  useEffect(() => {
    if (!isDirty) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [isDirty])

  const requestLeave = (target: Destination) => {
    if (isDirty) {
      setPendingTarget(target)
      return
    }
    setView(target)
  }

  const updateField = (key: keyof Product, value: string) => {
    setDraft((previous) => ({ ...previous, [key]: value }))
  }

  const handleSaveAndLeave = async () => {
    const target = pendingTarget
    if (!target || isSaving) return

    setIsSaving(true)
    await wait(SAVE_DELAY_MS)
    setBaseline(draft)
    setIsSaving(false)
    setPendingTarget(null)
    setView(target)
    toast.success(`Saved "${draft.name}"`)
  }

  const handleDiscardAndLeave = () => {
    const target = pendingTarget
    if (!target || isSaving) return

    setDraft(baseline)
    setPendingTarget(null)
    setView(target)
    toast("Changes discarded")
  }

  const handleSaveOnly = async () => {
    if (isSaving || !isDirty) return
    setIsSaving(true)
    await wait(SAVE_DELAY_MS)
    setBaseline(draft)
    setIsSaving(false)
    toast.success("Product saved")
  }

  const handleDialogOpenChange = (open: boolean) => {
    // Escape, overlay click, or "Keep editing" all cancel the navigation.
    if (!open && !isSaving) setPendingTarget(null)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster />

      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-2">
            <Package className="size-5 text-muted-foreground" aria-hidden="true" />
            <span className="font-semibold">Fernhill Market</span>
          </div>
          <nav aria-label="Main" className="flex items-center gap-1">
            {DESTINATIONS.map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                variant="ghost"
                size="sm"
                onClick={() => requestLeave(id)}
                aria-current={view === id ? "page" : undefined}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        {view === "editor" ? (
          <section className="space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <Button
                  variant="link"
                  className="h-auto p-0 text-muted-foreground"
                  onClick={() => requestLeave("product-list")}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Back to product list
                </Button>
                <h1 className="text-2xl font-semibold tracking-tight">Edit product</h1>
                <p className="text-sm text-muted-foreground">SKU {baseline.sku}</p>
              </div>
              <div className="flex items-center gap-3">
                {isDirty && (
                  <span className="text-sm text-muted-foreground" role="status">
                    Unsaved changes
                  </span>
                )}
                <Button onClick={handleSaveOnly} disabled={!isDirty || isSaving}>
                  <Save className="size-4" aria-hidden="true" />
                  {isSaving ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>

            <div className="grid gap-5 rounded-xl border bg-card p-6 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="product-name">Product name</Label>
                <Input
                  id="product-name"
                  value={draft.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  disabled={isSaving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-sku">SKU</Label>
                <Input
                  id="product-sku"
                  value={draft.sku}
                  onChange={(event) => updateField("sku", event.target.value)}
                  disabled={isSaving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-stock">Stock</Label>
                <Input
                  id="product-stock"
                  inputMode="numeric"
                  value={draft.stock}
                  onChange={(event) => updateField("stock", event.target.value)}
                  disabled={isSaving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-price">Price (USD)</Label>
                <Input
                  id="product-price"
                  inputMode="decimal"
                  value={draft.price}
                  onChange={(event) => updateField("price", event.target.value)}
                  disabled={isSaving}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="product-description">Description</Label>
                <Textarea
                  id="product-description"
                  rows={4}
                  value={draft.description}
                  onChange={(event) => updateField("description", event.target.value)}
                  disabled={isSaving}
                />
              </div>
            </div>
          </section>
        ) : (
          <section className="space-y-4 rounded-xl border bg-card p-6">
            <h1 className="text-2xl font-semibold tracking-tight">
              {DESTINATIONS.find((destination) => destination.id === view)?.label}
            </h1>
            <p className="text-sm text-muted-foreground">
              This page is outside the product editor.
            </p>
            <Button variant="outline" onClick={() => setView("editor")}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to product editor
            </Button>
          </section>
        )}
      </main>

      <AlertDialog open={pendingTarget !== null} onOpenChange={handleDialogOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="size-5" aria-hidden="true" />
            </div>
            <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes to &ldquo;{baseline.name}&rdquo;. If you leave now, these
              edits will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Keep editing</AlertDialogCancel>
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={handleDiscardAndLeave}
              disabled={isSaving}
            >
              Discard changes
            </Button>
            <Button onClick={handleSaveAndLeave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save and leave"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
