import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, Loader2, Save, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

const PRODUCT = {
  name: "Heirloom Tomato Seedlings",
  slug: "heirloom-tomato-seedlings",
  initialStatus: "draft" as ProductStatus,
  initialUnsaved: true,
  initialLastSaved: "2 minutes ago",
};

const PUBLISH_CHECKS: PublishCheck[] = [
  { id: "price", label: "Price is set", passed: true },
  { id: "image", label: "At least one image", passed: true },
  { id: "stock", label: "Stock quantity entered", passed: false },
];

const SIMULATED_LATENCY_MS = 900;

type ProductStatus = "draft" | "published";
type PendingAction = "save" | "publish";
type PublishCheck = { id: string; label: string; passed: boolean };

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function ProductEditorBottomBar() {
  const [status, setStatus] = useState<ProductStatus>(PRODUCT.initialStatus);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(PRODUCT.initialUnsaved);
  const [lastSavedLabel, setLastSavedLabel] = useState(PRODUCT.initialLastSaved);
  const [pending, setPending] = useState<PendingAction | null>(null);

  const isBusy = pending !== null;
  const failedChecks = PUBLISH_CHECKS.filter((check) => !check.passed);
  const isPublished = status === "published";

  async function handleSaveDraft() {
    setPending("save");
    try {
      await wait(SIMULATED_LATENCY_MS);
      setHasUnsavedChanges(false);
      setLastSavedLabel("just now");
      toast.success("Draft saved", {
        description: `${PRODUCT.name} is saved as a draft.`,
      });
    } finally {
      setPending(null);
    }
  }

  async function handlePublish() {
    if (failedChecks.length > 0) {
      toast.error("Can't publish yet", {
        description: `Still missing: ${failedChecks
          .map((check) => check.label.toLowerCase())
          .join(", ")}.`,
      });
      return;
    }

    setPending("publish");
    try {
      await wait(SIMULATED_LATENCY_MS);
      setStatus("published");
      setHasUnsavedChanges(false);
      setLastSavedLabel("just now");
      toast.success(isPublished ? "Changes published" : "Product published", {
        description: `${PRODUCT.name} is now live on the storefront.`,
      });
    } finally {
      setPending(null);
    }
  }

  function handlePreview() {
    window.open(`/products/${PRODUCT.slug}?preview=1`, "_blank", "noopener,noreferrer");
  }

  return (
    <footer className="sticky bottom-0 inset-x-0 z-20 border-t bg-background/95 px-6 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          {hasUnsavedChanges ? (
            <>
              <AlertCircle className="size-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span className="text-muted-foreground">Unsaved changes</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span className="text-muted-foreground">Saved {lastSavedLabel}</span>
            </>
          )}
          {!isPublished && failedChecks.length > 0 && (
            <span className="hidden text-muted-foreground md:inline">
              · {failedChecks.length} item{failedChecks.length > 1 ? "s" : ""} to finish before publishing
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleSaveDraft}
            disabled={isBusy}
          >
            {pending === "save" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            Save draft
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={handlePreview}
            disabled={isBusy}
          >
            <Eye className="size-4" aria-hidden="true" />
            Preview
          </Button>

          <Button
            type="button"
            onClick={handlePublish}
            disabled={isBusy}
          >
            {pending === "publish" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            {isPublished ? "Update live" : "Publish"}
          </Button>
        </div>
      </div>
    </footer>
  );
}
