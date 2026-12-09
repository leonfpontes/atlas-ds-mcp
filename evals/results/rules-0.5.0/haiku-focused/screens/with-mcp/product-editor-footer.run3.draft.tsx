import { Eye, Save, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

const PRODUCT_NAME = "Fernhill Market Oat Milk 1 L"
const PREVIEW_URL = "/products/fernhill-oat-milk-1l?preview=true"
const UNSAVED_STATUS = "Unsaved changes"

export default function ProductEditorActionBar() {
  const handleSaveDraft = () => {
    toast.success(`Draft saved: ${PRODUCT_NAME}`)
  }

  const handlePreview = () => {
    window.open(PREVIEW_URL, "_blank", "noopener,noreferrer")
  }

  const handlePublish = () => {
    toast.success(`Published: ${PRODUCT_NAME}`)
  }

  return (
    <div className="sticky bottom-0 z-10 w-full border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-5xl flex-col-reverse gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-muted-foreground" role="status">
          {UNSAVED_STATUS}
        </p>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button variant="outline" onClick={handleSaveDraft} className="w-full sm:w-auto">
            <Save />
            Save draft
          </Button>
          <Button variant="secondary" onClick={handlePreview} className="w-full sm:w-auto">
            <Eye />
            Preview product
          </Button>
          <Button onClick={handlePublish} className="w-full sm:w-auto">
            <Send />
            Publish product
          </Button>
        </div>
      </div>
    </div>
  )
}
