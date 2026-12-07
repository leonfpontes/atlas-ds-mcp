import { useState } from "react"
import { Eye, Loader2, Save, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"

const PRODUCT = {
  name: "Oak Cutting Board, Large",
  slug: "oak-cutting-board-large",
  lastSaved: "Saved today at 10:42",
}

const PREVIEW_URL = `https://shop.fernhillmarket.com/preview/${PRODUCT.slug}`

export default function ProductEditorBottomBar() {
  const [savingDraft, setSavingDraft] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [lastSaved, setLastSaved] = useState(PRODUCT.lastSaved)

  const busy = savingDraft || publishing

  async function handleSaveDraft() {
    setSavingDraft(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      setLastSaved(`Saved today at ${time}`)
      toast.success("Draft saved")
    } finally {
      setSavingDraft(false)
    }
  }

  async function handlePublish() {
    setPublishing(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      toast.success("Product published")
    } finally {
      setPublishing(false)
    }
  }

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{PRODUCT.name}</p>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {lastSaved}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <a href={PREVIEW_URL} target="_blank" rel="noopener noreferrer">
                <Eye />
                Preview product page
              </a>
            </Button>

            <Button variant="secondary" onClick={handleSaveDraft} disabled={busy}>
              {savingDraft ? <Loader2 className="animate-spin" /> : <Save />}
              Save draft
            </Button>

            <Button onClick={handlePublish} disabled={busy}>
              {publishing ? <Loader2 className="animate-spin" /> : <Send />}
              Publish product
            </Button>
          </div>
        </div>
      </div>
      <Toaster position="bottom-right" />
    </>
  )
}
