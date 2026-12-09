import { useState } from "react"
import { CircleAlert, RefreshCw, X } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription, AlertAction } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

const SYNC_STATUS = {
  supplier: "Northgate Produce",
  lastAttempt: "Today, 06:40",
  nextRetry: "Today, 07:40",
  reason: "The supplier feed returned an authentication error.",
}

export default function InventoryPage() {
  const [bannerOpen, setBannerOpen] = useState(true)

  const handleRetry = () => {
    toast("Retry requested", {
      description: `Supplier sync with ${SYNC_STATUS.supplier} will run again.`,
    })
  }

  return (
    <main className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Inventory</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market stock levels across all shelves.</p>
      </header>

      {bannerOpen && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Supplier sync failed</AlertTitle>
          <AlertDescription>
            <p>
              The last sync with {SYNC_STATUS.supplier} failed at {SYNC_STATUS.lastAttempt}.{" "}
              {SYNC_STATUS.reason} Stock counts may be out of date until the next retry at{" "}
              {SYNC_STATUS.nextRetry}.
            </p>
            <div className="mt-3">
              <Button variant="outline" size="sm" onClick={handleRetry}>
                <RefreshCw />
                Retry sync now
              </Button>
            </div>
          </AlertDescription>
          <AlertAction>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Dismiss"
              onClick={() => setBannerOpen(false)}
            >
              <X />
            </Button>
          </AlertAction>
        </Alert>
      )}
    </main>
  )
}
