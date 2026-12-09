import { useState } from "react";
import { Copy, Info, PackageOpen, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const STORE = {
  name: "Fernhill Market",
  url: "https://fernhillmarket.com/s/fernhill",
};

const EMPTY_REASONS = [
  "The store is new, and customers haven't found it yet.",
  "Shoppers who don't know the store link can't reach the storefront.",
  "Orders placed through connected channels will appear here automatically.",
];

export default function OrdersPage() {
  const [isSharing, setIsSharing] = useState(false);

  async function handleShare() {
    setIsSharing(true);
    try {
      if (typeof navigator !== "undefined" && "share" in navigator) {
        await navigator.share({
          title: STORE.name,
          text: `Shop ${STORE.name} online`,
          url: STORE.url,
        });
      } else {
        await navigator.clipboard.writeText(STORE.url);
        toast.success("Store link copied to clipboard");
      }
    } catch (error) {
      // The user dismissing the native share sheet is not an error.
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Couldn't share the link. Try copying it instead.");
    } finally {
      setIsSharing(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(STORE.url);
      toast.success("Store link copied to clipboard");
    } catch {
      toast.error("Couldn't copy the link. Please copy it manually.");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Orders from {STORE.name} will show up here.
        </p>
      </header>

      <Card>
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-muted">
            <PackageOpen className="size-6 text-muted-foreground" aria-hidden="true" />
          </div>
          <CardTitle>No orders yet</CardTitle>
          <CardDescription>
            Your store is set up, but no one has placed an order so far.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <div className="rounded-lg border bg-muted/40 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <Info className="size-4 text-muted-foreground" aria-hidden="true" />
              Why the list is empty
            </div>
            <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-muted-foreground">
              {EMPTY_REASONS.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-muted-foreground">
              Share your store link so customers can start shopping.
            </p>
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
              <Button
                onClick={handleShare}
                disabled={isSharing}
                className="sm:w-auto"
              >
                <Share2 className="size-4" aria-hidden="true" />
                {isSharing ? "Sharing..." : "Share store link"}
              </Button>
              <Button variant="outline" onClick={handleCopy}>
                <Copy className="size-4" aria-hidden="true" />
                Copy link
              </Button>
            </div>
            <code className="break-all text-xs text-muted-foreground">
              {STORE.url}
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
