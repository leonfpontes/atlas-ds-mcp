import { useState } from "react"
import { CircleAlert, RefreshCw, X } from "lucide-react"
import { toast } from "sonner"
import {
  Alert,
  AlertTitle,
  AlertDescription,
  AlertAction,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

const STORE_NAME = "Fernhill Market"

const SUPPLIER_SYNC = {
  supplier: "Northfield Wholesale",
  lastAttemptAt: new Date("2025-06-12T06:00:00"),
  nextRetryAt: new Date("2025-06-12T07:00:00"),
  reason: "The supplier feed did not respond (HTTP 503).",
}

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
})

export default function InventoryPage() {
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const lastAttempt = timeFormatter.format(SUPPLIER_SYNC.lastAttemptAt)
  const nextRetry = timeFormatter.format(SUPPLIER_SYNC.nextRetryAt)

  const handleRetryNow = () => {
    toast.message("Retrying the supplier sync", {
      description: `${SUPPLIER_SYNC.supplier} stock levels will update when the sync completes.`,
    })
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold text-foreground">Inventory</h1>
        <p className="text-sm text-muted-foreground">
          Stock levels across all shelves and the back room.
        </p>
      </header>

      {!bannerDismissed && (
        <Alert variant="destructive" role="alert">
          <CircleAlert />
          <AlertTitle>Supplier sync failed</AlertTitle>
          <AlertDescription>
            <p>
              Stock from {SUPPLIER_SYNC.supplier} was last updated at{" "}
              {lastAttempt} and may be out of date. {SUPPLIER_SYNC.reason}
            </p>
            <p>
              The next automatic retry is at {nextRetry}. You can also retry
              now.
            </p>
          </AlertDescription>
          <AlertAction>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="default" onClick={handleRetryNow}>
                <RefreshCw />
                Retry now
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Dismiss"
                onClick={() => setBannerDismissed(true)}
              >
                <X />
              </Button>
            </div>
          </AlertAction>
        </Alert>
      )}
    </div>
  )
}
