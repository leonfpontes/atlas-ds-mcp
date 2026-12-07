import { useState } from "react"
import { Eye, Loader2, Save, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"

const PRODUCT = {
  name: "Wildflower Honey, 340 g",
  previewUrl: "https://fernhillmarket.example/products/wildflower-honey-340g?preview=1",
  lastSavedAt: "10:42",
}

type PendingAction = "draft" | "publish" | null

function currentTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

export default function ProductEditorBottomBar() {
  const [pending, setPending] = useState<PendingAction>(null)
  const [lastSavedAt, setLastSavedAt] = useState(PRODUCT.lastSavedAt)
  const [published, setPublished] = useState(false)

  function saveDraft() {
    setPending("draft")
    window.setTimeout(() => {
      setPending(null)
      setLastSavedAt(currentTime())
      toast.success("Draft saved")
    }, 800)
  }

  function publishProduct() {
    setPending("publish")
    window.setTimeout(() => {
      setPending(null)
      setPublished(true)
      setLastSavedAt(currentTime())
      toast.success(`${PRODUCT.name} published`)
    }, 1000)
  }

  const busy = pending !== null

  return (
    <>
      <footer
        aria-label="Product actions"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background text-foreground"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{PRODUCT.name}</p>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {published ? "Published" : "Draft"} · Last saved at {lastSavedAt}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <Button variant="ghost" asChild>
              <a href={PRODUCT.previewUrl} target="_blank" rel="noreferrer">
                <Eye aria-hidden="true" />
                Preview product page
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Button>
            <Button variant="outline" onClick={saveDraft} disabled={busy}>
              {pending === "draft" ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Save aria-hidden="true" />
              )}
              {pending === "draft" ? "Saving draft…" : "Save draft"}
            </Button>
            <Button onClick={publishProduct} disabled={busy}>
              {pending === "publish" ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Send aria-hidden="true" />
              )}
              {pending === "publish"
                ? "Publishing…"
                : published
                  ? "Publish changes"
                  : "Publish product"}
            </Button>
          </div>
        </div>
      </footer>
      <Toaster />
    </>
  )
}
