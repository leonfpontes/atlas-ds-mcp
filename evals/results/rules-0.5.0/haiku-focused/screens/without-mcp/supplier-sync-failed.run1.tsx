import { useState } from "react"
import { RefreshCw, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

const STORE_NAME = "Fernhill Market"
const SUPPLIER_NAME = "Northwind Wholesale"
const LAST_SYNC_ATTEMPT = new Date("2025-06-12T08:14:00-04:00")
const NEXT_RETRY_AT = new Date("2025-06-12T08:44:00-04:00")
const LAST_SYNC_ERROR = "Supplier feed returned HTTP 503 (Service Unavailable)."
const RETRY_DELAY_MS = 1500

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
})

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
})

export default function InventoryPage() {
  const [isRetrying, setIsRetrying] = useState(false)
  const [lastAttempt, setLastAttempt] = useState(LAST_SYNC_ATTEMPT)
  const [nextRetry, setNextRetry] = useState(NEXT_RETRY_AT)
  const [syncFailed, setSyncFailed] = useState(true)

  async function handleRetryNow() {
    setIsRetrying(true)
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))

    const now = new Date()
    const retryInMs = 30 * 60 * 1000
    setLastAttempt(now)
    setNextRetry(new Date(now.getTime() + retryInMs))
    setIsRetrying(false)

    // Simulated outcome: the retry fails again.
    setSyncFailed(true)
    toast.error(`${SUPPLIER_NAME} sync failed again. Next automatic retry scheduled.`)
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
        <p className="text-sm text-muted-foreground">
          Stock levels synced from your suppliers.
        </p>
      </header>

      {syncFailed && (
        <Alert variant="destructive" className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-3">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <AlertTitle>Last supplier sync failed</AlertTitle>
              <AlertDescription>
                <p>
                  {SUPPLIER_NAME} sync failed at {timeFormatter.format(lastAttempt)}.{" "}
                  {LAST_SYNC_ERROR}
                </p>
                <p className="mt-1">
                  Next automatic retry: {dateTimeFormatter.format(nextRetry)}. Stock counts may be out of date until the sync succeeds.
                </p>
              </AlertDescription>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRetryNow}
            disabled={isRetrying}
            className="shrink-0 bg-background"
          >
            <RefreshCw className={isRetrying ? "animate-spin" : undefined} aria-hidden="true" />
            {isRetrying ? "Retrying..." : "Retry now"}
          </Button>
        </Alert>
      )}
    </div>
  )
}
