import { useEffect, useState } from "react"
import { ArrowRight, Loader2, Save, TriangleAlert, Undo2 } from "lucide-react"
import { Toaster, toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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

type Product = {
  name: string
  category: string
  price: string
  stock: string
  description: string
}

type PageId = "products" | "inventory" | "dashboard"

const SAVED_PRODUCT: Product = {
  name: "Organic Honeycrisp Apples",
  category: "Produce",
  price: "4.99",
  stock: "128",
  description: "Crisp, sweet apples grown on family-owned orchards in the Hudson Valley.",
}

// Draft starts out different from saved so the guard has something to protect.
const INITIAL_DRAFT: Product = {
  ...SAVED_PRODUCT,
  price: "5.49",
  stock: "96",
  description: "Crisp, sweet apples from family-owned orchards in the Hudson Valley. Best in fall.",
}

const FIELD_LABELS: Record<keyof Product, string> = {
  name: "Product name",
  category: "Category",
  price: "Price (USD)",
  stock: "Units in stock",
  description: "Description",
}

const PAGE_LABELS: Record<PageId, string> = {
  products: "Products",
  inventory: "Inventory",
  dashboard: "Dashboard",
}

const PRODUCT_FIELDS = Object.keys(FIELD_LABELS) as (keyof Product)[]

// Stand-in for the real API call. Replace with the actual mutation.
async function saveProduct(product: Product): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  if (!product.name.trim()) {
    throw new Error("Product name is required.")
  }
}

export default function ProductEditorLeaveGuard() {
  const [currentPage, setCurrentPage] = useState<PageId>("products")
  const [pendingPage, setPendingPage] = useState<PageId | null>(null)
  const [saved, setSaved] = useState<Product>(SAVED_PRODUCT)
  const [draft, setDraft] = useState<Product>(INITIAL_DRAFT)
  const [isSaving, setIsSaving] = useState(false)

  const changedFields = PRODUCT_FIELDS.filter((key) => draft[key] !== saved[key])
  const isDirty = changedFields.length > 0

  // Browser-level guard for reloads and closing the tab.
  useEffect(() => {
    if (!isDirty) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [isDirty])

  const requestLeave = (page: PageId) => {
    if (page === currentPage) return
    if (!isDirty) {
      setCurrentPage(page)
      return
    }
    setPendingPage(page)
  }

  const navigateToPending = () => {
    if (pendingPage) setCurrentPage(pendingPage)
    setPendingPage(null)
  }

  const handleKeepEditing = () => {
    setPendingPage(null)
  }

  const handleDiscard = () => {
    setDraft(saved)
    toast("Changes discarded", {
      description: `Your edits to ${saved.name} were not saved.`,
    })
    navigateToPending()
  }

  const handleSaveAndLeave = async () => {
    setIsSaving(true)
    try {
      await saveProduct(draft)
      setSaved(draft)
      toast.success("Product saved", {
        description: `${draft.name} is up to date.`,
      })
      setIsSaving(false)
      navigateToPending()
    } catch (error) {
      setIsSaving(false)
      toast.error("Could not save product", {
        description: error instanceof Error ? error.message : "Please try again.",
      })
      // Dialog stays open so the manager can fix the problem or discard.
    }
  }

  const updateField = (key: keyof Product, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster richColors position="top-right" />

      <header className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="text-lg font-semibold">Fernhill Market</span>
          <Badge variant="secondary">Manager</Badge>
        </div>
        <nav className="flex items-center gap-2" aria-label="Main">
          {(Object.keys(PAGE_LABELS) as PageId[]).map((page) => (
            <Button
              key={page}
              variant={currentPage === page ? "default" : "ghost"}
              size="sm"
              aria-current={currentPage === page ? "page" : undefined}
              onClick={() => requestLeave(page)}
            >
              {PAGE_LABELS[page]}
            </Button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 px-6 py-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Edit product</h1>
            <p className="text-sm text-muted-foreground">
              {isDirty
                ? `${changedFields.length} unsaved ${changedFields.length === 1 ? "change" : "changes"}`
                : "All changes saved"}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={!isDirty || isSaving}
            onClick={() => setDraft(saved)}
          >
            <Undo2 className="size-4" />
            Reset
          </Button>
        </div>

        <div className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="product-name">{FIELD_LABELS.name}</Label>
            <Input
              id="product-name"
              value={draft.name}
              onChange={(e) => updateField("name", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="product-category">{FIELD_LABELS.category}</Label>
              <Input
                id="product-category"
                value={draft.category}
                onChange={(e) => updateField("category", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-price">{FIELD_LABELS.price}</Label>
              <Input
                id="product-price"
                inputMode="decimal"
                value={draft.price}
                onChange={(e) => updateField("price", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-stock">{FIELD_LABELS.stock}</Label>
              <Input
                id="product-stock"
                inputMode="numeric"
                value={draft.stock}
                onChange={(e) => updateField("stock", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="product-description">{FIELD_LABELS.description}</Label>
            <textarea
              id="product-description"
              rows={4}
              value={draft.description}
              onChange={(e) => updateField("description", e.target.value)}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
          </div>
        </div>
      </main>

      <AlertDialog
        open={pendingPage !== null}
        onOpenChange={(open) => {
          if (!open && !isSaving) setPendingPage(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <TriangleAlert className="size-5" aria-hidden="true" />
              </div>
              <AlertDialogTitle>Leave with unsaved changes?</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="pt-2">
              You have edits to <span className="font-medium text-foreground">{saved.name}</span>
              {pendingPage && (
                <>
                  {" "}that will be lost if you go to{" "}
                  <span className="font-medium text-foreground">{PAGE_LABELS[pendingPage]}</span>
                </>
              )}
              . Save them first, or discard them.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <ul className="divide-y rounded-md border text-sm">
            {changedFields.map((key) => (
              <li key={key} className="grid gap-1 px-3 py-2">
                <span className="font-medium">{FIELD_LABELS[key]}</span>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="line-through truncate">{saved[key] || "—"}</span>
                  <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate text-foreground">{draft[key] || "—"}</span>
                </div>
              </li>
            ))}
          </ul>

          <AlertDialogFooter className="gap-2 sm:gap-2">
            <AlertDialogCancel disabled={isSaving} onClick={handleKeepEditing}>
              Keep editing
            </AlertDialogCancel>
            <Button variant="destructive" disabled={isSaving} onClick={handleDiscard}>
              Discard changes
            </Button>
            <AlertDialogAction
              disabled={isSaving}
              onClick={(event) => {
                // Keep the dialog open until the save finishes.
                event.preventDefault()
                void handleSaveAndLeave()
              }}
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {isSaving ? "Saving…" : "Save and leave"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
