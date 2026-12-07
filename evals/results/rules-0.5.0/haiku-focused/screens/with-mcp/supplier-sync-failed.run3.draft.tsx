import { useState } from "react";
import { CircleAlert, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertTitle, AlertDescription, AlertAction } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

const SYNC_STATUS = {
  supplier: "Northfield Produce",
  lastAttempt: "Today, 06:12",
  nextRetry: "07:12",
  minutesUntilRetry: 45,
  errorReason: "The supplier API returned a timeout after 30 seconds.",
};

export default function InventoryPage() {
  const [retrying, setRetrying] = useState(false);

  const handleRetry = () => {
    setRetrying(true);
    toast("Retrying sync with " + SYNC_STATUS.supplier + "…");
    setTimeout(() => setRetrying(false), 1500);
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <Toaster />
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Inventory</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market · Stock levels across all shelves</p>
      </header>

      <Alert variant="destructive">
        <CircleAlert />
        <AlertTitle>Last supplier sync failed</AlertTitle>
        <AlertDescription>
          <p>
            Sync with {SYNC_STATUS.supplier} failed at {SYNC_STATUS.lastAttempt}. {SYNC_STATUS.errorReason}
          </p>
          <p>
            Next automatic retry at {SYNC_STATUS.nextRetry} (in {SYNC_STATUS.minutesUntilRetry} minutes). Stock counts may be out of date until it succeeds.
          </p>
        </AlertDescription>
        <AlertAction>
          <Button variant="outline" size="default" onClick={handleRetry} disabled={retrying}>
            <RefreshCw />
            {retrying ? "Retrying…" : "Retry sync now"}
          </Button>
        </AlertAction>
      </Alert>
    </main>
  );
}
