import { useState } from "react"
import { Eye, Loader2, Save, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

const PRODUCT = {
  name: "Enamel camp mug",
  slug: "enamel-camp-mug",
  lastSaved: "Last saved today at 10:42",
}

const PREVIEW_BASE_URL = "https://fernhillmarket.com/products"

type PendingAction = "draft" | "publish" | null

export default function ProductEditorBottomBar() {
  const [pending, setPending] = useState<PendingAction>(null)

  const isBusy = pending !== null

  const handleSaveDraft = async () => {
    setPending("draft")
    try {
      await new Promise((resolve) => setTimeout(resolve, 600))
      toast.success(`Draft of "${PRODUCT.name}" saved`)
    } finally {
      setPending(null)
    }
  }

  const handlePreview = () => {
    window.open(
      `${PREVIEW_BASE_URL}/${PRODUCT.slug}?preview=1`,
      "_blank",
      "noopener,noreferrer"
    )
  }

  const handlePublish = async () => {
    setPending("publish")
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      toast.success(`"${PRODUCT.name}" is now published`)
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="sticky bottom-0 z-10 w-full border-t border-border bg-background">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {PRODUCT.lastSaved}
        </p>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleSaveDraft}
            disabled={isBusy}
          >
            {pending === "draft" ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Save aria-hidden="true" />
            )}
            Save draft
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={handlePreview}
            disabled={isBusy}
          >
            <Eye aria-hidden="true" />
            Preview product page
          </Button>

          <Button
            type="button"
            onClick={handlePublish}
            disabled={isBusy}
          >
            {pending === "publish" ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Send aria-hidden="true" />
            )}
            Publish product
          </Button>
        </div>
      </div>
    </div>
  )
}
