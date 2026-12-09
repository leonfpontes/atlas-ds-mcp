import { useState } from "react";
import { Eye, Loader2, Save, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const PRODUCT = {
  id: "prod_1042",
  name: "Wild Thyme Honey, 340 g",
  slug: "wild-thyme-honey-340g",
  price: 9.5,
  stock: 48,
  imageCount: 3,
  description:
    "Raw honey gathered from hillside meadows above the Fernhill valley, bottled unfiltered.",
};

const PUBLISH_CHECKS = [
  {
    id: "name",
    label: "Product name",
    passes: (p: typeof PRODUCT) => p.name.trim().length > 0,
  },
  {
    id: "price",
    label: "Price",
    passes: (p: typeof PRODUCT) => p.price > 0,
  },
  {
    id: "images",
    label: "At least one image",
    passes: (p: typeof PRODUCT) => p.imageCount > 0,
  },
  {
    id: "description",
    label: "Description",
    passes: (p: typeof PRODUCT) => p.description.trim().length >= 20,
  },
];

type PendingAction = "saving" | "publishing" | null;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const formatTime = (date: Date) =>
  date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function ProductEditorBottomBar() {
  const [pending, setPending] = useState<PendingAction>(null);
  const [isDirty, setIsDirty] = useState(true);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isPublished, setIsPublished] = useState(false);

  const busy = pending !== null;

  const handleSaveDraft = async () => {
    setPending("saving");
    try {
      await wait(800);
      setLastSaved(new Date());
      setIsDirty(false);
      toast.success("Draft saved");
    } catch {
      toast.error("Could not save draft. Please try again.");
    } finally {
      setPending(null);
    }
  };

  const handlePreview = () => {
    window.open(`/products/${PRODUCT.slug}?preview=1`, "_blank", "noopener");
  };

  const handlePublish = async () => {
    const failing = PUBLISH_CHECKS.filter((check) => !check.passes(PRODUCT));

    if (failing.length > 0) {
      toast.error("This product can't be published yet", {
        description: `Fix: ${failing.map((check) => check.label).join(", ")}.`,
      });
      return;
    }

    setPending("publishing");
    try {
      await wait(1200);
      setIsPublished(true);
      setIsDirty(false);
      setLastSaved(new Date());
      toast.success(`${PRODUCT.name} is now live`);
    } catch {
      toast.error("Publishing failed. Your draft is still saved.");
    } finally {
      setPending(null);
    }
  };

  const statusText = isPublished
    ? "Published"
    : isDirty
      ? "Unsaved changes"
      : lastSaved
        ? `Draft saved at ${formatTime(lastSaved)}`
        : "Draft";

  return (
    <div className="sticky bottom-0 z-20 w-full border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <span
            aria-hidden
            className={`size-2 shrink-0 rounded-full ${
              isPublished
                ? "bg-emerald-500"
                : isDirty
                  ? "bg-amber-500"
                  : "bg-muted-foreground/50"
            }`}
          />
          <span className="truncate" role="status" aria-live="polite">
            {statusText}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleSaveDraft}
            disabled={busy || !isDirty}
          >
            {pending === "saving" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Save />
            )}
            {pending === "saving" ? "Saving…" : "Save draft"}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handlePreview}
            disabled={busy}
          >
            <Eye />
            Preview
          </Button>

          <Button
            type="button"
            size="lg"
            onClick={handlePublish}
            disabled={busy || isPublished}
          >
            {pending === "publishing" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Send />
            )}
            {isPublished
              ? "Published"
              : pending === "publishing"
                ? "Publishing…"
                : "Publish"}
          </Button>
        </div>
      </div>
    </div>
  );
}
