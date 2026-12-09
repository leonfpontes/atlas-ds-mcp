import { Eye, Save, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

const PREVIEW_URL = "https://fernhillmarket.example/products/preview"

export default function ProductEditorActionBar() {
  const handleSaveDraft = () => {
    toast.success("Draft saved")
  }

  const handlePreview = () => {
    window.open(PREVIEW_URL, "_blank", "noopener,noreferrer")
  }

  const handlePublish = () => {
    toast.success("Product published")
  }

  return (
    <div className="sticky bottom-0 z-10 w-full border-t border-border bg-background">
      <div className="mx-auto flex max-w-5xl flex-col-reverse gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:px-6">
        <Button type="button" variant="outline" onClick={handleSaveDraft}>
          <Save />
          Save draft
        </Button>
        <Button type="button" variant="secondary" onClick={handlePreview}>
          <Eye />
          Preview product
        </Button>
        <Button type="button" onClick={handlePublish}>
          <Send />
          Publish product
        </Button>
      </div>
    </div>
  )
}
