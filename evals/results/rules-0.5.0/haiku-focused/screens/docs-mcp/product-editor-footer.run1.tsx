// Mount <Toaster /> once at the app root (from "@/components/ui/sonner").
import { Eye, Save, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

const PRODUCT_PREVIEW_URL = "https://fernhillmarket.example/products/preview/oak-cutting-board"

export default function ProductEditorActionBar() {
  const handleSaveDraft = () => {
    toast.success("Draft saved")
  }

  const handlePreview = () => {
    window.open(PRODUCT_PREVIEW_URL, "_blank", "noopener,noreferrer")
  }

  const handlePublish = () => {
    toast.success("Product published")
  }

  return (
    <div className="sticky bottom-0 z-10 w-full border-t border-border bg-background">
      <div className="flex flex-col-reverse gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          className="w-full sm:w-auto"
          onClick={handleSaveDraft}
        >
          <Save />
          Save draft
        </Button>

        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          onClick={handlePreview}
        >
          <Eye />
          Preview product page
        </Button>

        <Button
          type="button"
          className="w-full sm:w-auto"
          onClick={handlePublish}
        >
          <Send />
          Publish product
        </Button>
      </div>
    </div>
  )
}
