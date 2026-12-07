import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import {
  CheckCircle2,
  Circle,
  CloudUpload,
  ExternalLink,
  Eye,
  Loader2,
  Rocket,
  Save,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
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

type ProductFields = {
  title: string
  price: string
  description: string
}

const INITIAL_PRODUCT: ProductFields = {
  title: "Heirloom Tomato Seedlings (6-pack)",
  price: "14.50",
  description:
    "Hardy Brandywine and Cherokee Purple seedlings, grown organically at Fernhill's greenhouse and ready to plant out after the last frost.",
}

const PRODUCT_SLUG = "heirloom-tomato-seedlings-6-pack"
const PREVIEW_BASE_URL = "https://fernhillmarket.com/products/preview"
const INITIAL_SAVED_AT = new Date(Date.now() - 1000 * 60 * 12)

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function formatRelative(date: Date, now: number) {
  const seconds = Math.max(0, Math.round((now - date.getTime()) / 1000))
  if (seconds < 45) return "just now"
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  return date.toLocaleDateString()
}

function sameFields(a: ProductFields | null, b: ProductFields | null) {
  if (!a || !b) return false
  return a.title === b.title && a.price === b.price && a.description === b.description
}

export default function ProductEditorBottomBar() {
  const [product, setProduct] = useState<ProductFields>(INITIAL_PRODUCT)
  const [saved, setSaved] = useState<ProductFields>(INITIAL_PRODUCT)
  const [published, setPublished] = useState<ProductFields | null>(null)
  const [lastSavedAt, setLastSavedAt] = useState<Date>(INITIAL_SAVED_AT)
  const [now, setNow] = useState(() => Date.now())

  const [isSaving, setIsSaving] = useState(false)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const isBusy = isSaving || isPreviewing || isPublishing
  const isDirty = !sameFields(product, saved)
  const isPublished = published !== null
  const isLiveUpToDate = isPublished && !isDirty && sameFields(saved, published)

  const missingFields = useMemo(() => {
    const missing: string[] = []
    if (!product.title.trim()) missing.push("a title")
    const price = Number(product.price)
    if (!product.price.trim() || Number.isNaN(price) || price <= 0) missing.push("a valid price")
    return missing
  }, [product])

  const canPublish = missingFields.length === 0 && !isLiveUpToDate && !isBusy

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(id)
  }, [])

  const persistDraft = useCallback(async () => {
    await wait(700)
    const savedAt = new Date()
    setSaved(product)
    setLastSavedAt(savedAt)
    setNow(savedAt.getTime())
  }, [product])

  const handleSaveDraft = useCallback(async () => {
    if (!isDirty || isBusy) return
    setIsSaving(true)
    try {
      await persistDraft()
      toast.success("Draft saved", {
        description: isPublished
          ? "Your changes are saved but not yet visible to customers."
          : "Only your team can see this product.",
      })
    } catch {
      toast.error("Couldn't save the draft. Check your connection and try again.")
    } finally {
      setIsSaving(false)
    }
  }, [isDirty, isBusy, isPublished, persistDraft])

  const handlePreview = async () => {
    if (isBusy) return
    setIsPreviewing(true)
    try {
      if (isDirty) {
        await persistDraft()
        toast.success("Draft saved for preview")
      }
      window.open(`${PREVIEW_BASE_URL}/${PRODUCT_SLUG}`, "_blank", "noopener,noreferrer")
    } catch {
      toast.error("Couldn't open the preview. Try again.")
    } finally {
      setIsPreviewing(false)
    }
  }

  const handlePublish = async () => {
    setIsPublishing(true)
    try {
      await wait(1000)
      const publishedAt = new Date()
      setSaved(product)
      setPublished(product)
      setLastSavedAt(publishedAt)
      setNow(publishedAt.getTime())
      setConfirmOpen(false)
      toast.success(isPublished ? "Changes published" : "Product published", {
        description: `“${product.title}” is now live on Fernhill Market.`,
        action: {
          label: "View",
          onClick: () =>
            window.open(
              `https://fernhillmarket.com/products/${PRODUCT_SLUG}`,
              "_blank",
              "noopener,noreferrer",
            ),
        },
      })
    } catch {
      toast.error("Publishing failed. Your draft is still saved.")
    } finally {
      setIsPublishing(false)
    }
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault()
        void handleSaveDraft()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [handleSaveDraft])

  useEffect(() => {
    if (!isDirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [isDirty])

  const statusText = isSaving
    ? "Saving draft…"
    : isPublishing
      ? "Publishing…"
      : isDirty
        ? "Unsaved changes"
        : isLiveUpToDate
          ? `Published ${formatRelative(lastSavedAt, now)}`
          : isPublished
            ? `Saved ${formatRelative(lastSavedAt, now)} · changes not live`
            : `Draft saved ${formatRelative(lastSavedAt, now)}`

  const publishLabel = isLiveUpToDate
    ? "Published"
    : isPublished
      ? "Publish changes"
      : "Publish"

  const publishDisabledReason =
    missingFields.length > 0
      ? `Add ${missingFields.join(" and ")} before publishing.`
      : isLiveUpToDate
        ? "The live product page is up to date."
        : null

  const updateField =
    (field: keyof ProductFields) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setProduct((prev) => ({ ...prev, [field]: event.target.value }))

  return (
    <TooltipProvider delayDuration={200}>
      <div className="min-h-screen bg-muted/30">
        <main className="mx-auto max-w-3xl px-4 pt-8 pb-32 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Edit product</h1>
            <Badge variant={isPublished ? "default" : "secondary"}>
              {isPublished ? "Live" : "Draft"}
            </Badge>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Product details</CardTitle>
              <CardDescription>
                Customers see this information on the product page.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="product-title">Title</Label>
                <Input
                  id="product-title"
                  value={product.title}
                  onChange={updateField("title")}
                  placeholder="e.g. Wildflower Honey, 340 g"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="product-price">Price (USD)</Label>
                <Input
                  id="product-price"
                  inputMode="decimal"
                  value={product.price}
                  onChange={updateField("price")}
                  placeholder="0.00"
                  className="max-w-40"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="product-description">Description</Label>
                <Textarea
                  id="product-description"
                  rows={5}
                  value={product.description}
                  onChange={updateField("description")}
                />
              </div>
            </CardContent>
          </Card>
        </main>

        <footer
          role="region"
          aria-label="Product actions"
          className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div
              className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground"
              aria-live="polite"
            >
              {isSaving || isPublishing ? (
                <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : isDirty ? (
                <Circle
                  className="size-2.5 shrink-0 fill-amber-500 text-amber-500"
                  aria-hidden="true"
                />
              ) : isLiveUpToDate ? (
                <CheckCircle2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
              ) : (
                <CloudUpload className="size-4 shrink-0" aria-hidden="true" />
              )}
              <span className={isDirty ? "truncate font-medium text-foreground" : "truncate"}>
                {statusText}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="flex-1 sm:flex-none" tabIndex={!isDirty ? 0 : undefined}>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleSaveDraft}
                      disabled={!isDirty || isBusy}
                    >
                      {isSaving ? (
                        <Loader2 className="animate-spin" aria-hidden="true" />
                      ) : (
                        <Save aria-hidden="true" />
                      )}
                      Save draft
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {isDirty ? "Save without publishing (⌘S / Ctrl+S)" : "No unsaved changes"}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex-1 sm:flex-none"
                    onClick={handlePreview}
                    disabled={isBusy}
                  >
                    {isPreviewing ? (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Eye aria-hidden="true" />
                    )}
                    Preview
                    <ExternalLink className="size-3.5 opacity-60" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {isDirty
                    ? "Saves your draft, then opens the product page preview"
                    : "Open the product page preview in a new tab"}
                </TooltipContent>
              </Tooltip>

              <Separator orientation="vertical" className="mx-1 hidden h-6 sm:block" />

              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    className="flex-1 sm:flex-none"
                    tabIndex={publishDisabledReason ? 0 : undefined}
                  >
                    <Button
                      className="w-full"
                      onClick={() => setConfirmOpen(true)}
                      disabled={!canPublish}
                    >
                      {isPublishing ? (
                        <Loader2 className="animate-spin" aria-hidden="true" />
                      ) : isLiveUpToDate ? (
                        <CheckCircle2 aria-hidden="true" />
                      ) : (
                        <Rocket aria-hidden="true" />
                      )}
                      {publishLabel}
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {publishDisabledReason ?? "Make this product visible to customers"}
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </footer>

        <AlertDialog
          open={confirmOpen}
          onOpenChange={(open) => !isPublishing && setConfirmOpen(open)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {isPublished ? "Publish your changes?" : "Publish this product?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {isPublished
                  ? `Customers will see the updated “${product.title}” right away.`
                  : `“${product.title}” will be listed on Fernhill Market at $${Number(
                      product.price,
                    ).toFixed(2)} and visible to customers right away.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPublishing}>Keep editing</AlertDialogCancel>
              <AlertDialogAction
                disabled={isPublishing}
                onClick={(event) => {
                  event.preventDefault()
                  void handlePublish()
                }}
              >
                {isPublishing ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Rocket aria-hidden="true" />
                )}
                {isPublishing ? "Publishing…" : isPublished ? "Publish changes" : "Publish"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  )
}
