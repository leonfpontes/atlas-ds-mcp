import { useState } from "react"
import { Eye, Save, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

const PRODUCT = {
  name: "Enamel camp mug",
  status: "Draft",
  lastSaved: "Saved 2 minutes ago",
  previewUrl: "https://fernhillmarket.com/products/enamel-camp-mug?preview=1",
}

export default function ProductEditorBottomBar() {
  const [busy, setBusy] = useState<"draft" | "publish" | null>(null)

  const saveDraft = () => {
    setBusy("draft")
    window.setTimeout(() => {
      setBusy(null)
      toast.success("Draft saved", {
        description: `${PRODUCT.name} is saved as a draft.`,
      })
    }, 600)
  }

  const publish = () => {
    setBusy("publish")
    window.setTimeout(() => {
      setBusy(null)
      toast.success("Product published", {
        description: `${PRODUCT.name} is now live on the store.`,
      })
    }, 800)
  }

  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background px-6 py-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{PRODUCT.status}</p>
        <p className="text-sm text-muted-foreground">{PRODUCT.lastSaved}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" asChild>
          <a href={PRODUCT.previewUrl} target="_blank" rel="noreferrer">
            <Eye />
            Preview product page
          </a>
        </Button>

        <Button
          variant="outline"
          onClick={saveDraft}
          disabled={busy !== null}
        >
          <Save />
          {busy === "draft" ? "Saving draft…" : "Save draft"}
        </Button>

        <Button onClick={publish} disabled={busy !== null}>
          <Send />
          {busy === "publish" ? "Publishing…" : "Publish product"}
        </Button>
      </div>
    </div>
  )
}
