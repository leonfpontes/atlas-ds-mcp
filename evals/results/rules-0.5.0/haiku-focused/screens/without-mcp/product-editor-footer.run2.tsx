import { useState } from "react"
import { CheckCircle2, Eye, Loader2, Save, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

const PRODUCT = {
  name: "Stoneware Herb Planter",
  slug: "stoneware-herb-planter",
  status: "draft" as ProductStatus,
  lastSavedAt: "2025-05-14T09:41:00.000Z",
  hasUnsavedChanges: true,
}

const STOREFRONT_BASE_URL = "https://fernhillmarket.com/products"
const SIMULATED_REQUEST_MS = 900

type ProductStatus = "draft" | "published"
type PendingAction = "save" | "publish" | "preview"

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

function formatSavedTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso))
}

export default function ProductEditorBottomBar() {
  const [status, setStatus] = useState<ProductStatus>(PRODUCT.status)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(PRODUCT.lastSavedAt)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(PRODUCT.hasUnsavedChanges)
  const [pending, setPending] = useState<PendingAction | null>(null)

  const isBusy = pending !== null
  const isPublished = status === "published"

  async function saveDraft() {
    setPending("save")
    await wait(SIMULATED_REQUEST_MS)
    setLastSavedAt(new Date().toISOString())
    setHasUnsavedChanges(false)
    setPending(null)
    toast.success("Draft saved")
  }

  async function handlePreview() {
    setPending("preview")
    if (hasUnsavedChanges) {
      await wait(SIMULATED_REQUEST_MS)
      setLastSavedAt(new Date().toISOString())
      setHasUnsavedChanges(false)
    }
    setPending(null)
    window.open(
      `${STOREFRONT_BASE_URL}/${PRODUCT.slug}?preview=1`,
      "_blank",
      "noopener,noreferrer"
    )
  }

  async function handlePublish() {
    setPending("publish")
    await wait(SIMULATED_REQUEST_MS)
    const now = new Date().toISOString()
    setStatus("published")
    setLastSavedAt(now)
    setHasUnsavedChanges(false)
    setPending(null)
    toast.success(
      isPublished ? `${PRODUCT.name} updated` : `${PRODUCT.name} is now live`
    )
  }

  function renderStatusText() {
    if (pending === "save") return "Saving draft…"
    if (pending === "publish") return "Publishing…"
    if (hasUnsavedChanges) return "Unsaved changes"
    if (lastSavedAt) return `Saved at ${formatSavedTime(lastSavedAt)}`
    return "Not saved yet"
  }

  return (
    <footer className="sticky bottom-0 z-20 w-full border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          {pending ? (
            <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
          ) : !hasUnsavedChanges && lastSavedAt ? (
            <CheckCircle2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
          ) : null}
          <span className="truncate" aria-live="polite">
            {renderStatusText()}
          </span>
          <span className="hidden truncate sm:inline">
            {"· "}
            {PRODUCT.name}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={saveDraft}
            disabled={isBusy || !hasUnsavedChanges}
          >
            {pending === "save" ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Save aria-hidden="true" />
            )}
            Save draft
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handlePreview}
            disabled={isBusy}
          >
            {pending === "preview" ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Eye aria-hidden="true" />
            )}
            Preview
          </Button>

          <Button
            type="button"
            onClick={handlePublish}
            disabled={isBusy || (isPublished && !hasUnsavedChanges)}
          >
            {pending === "publish" ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Send aria-hidden="true" />
            )}
            {isPublished ? "Update live product" : "Publish"}
          </Button>
        </div>
      </div>
    </footer>
  )
}
