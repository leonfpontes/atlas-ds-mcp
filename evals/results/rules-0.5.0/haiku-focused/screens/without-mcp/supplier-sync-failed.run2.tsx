import { useState } from "react"
import { RefreshCw, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

const STORE_NAME = "Fernhill Market"
const SUPPLIER_NAME = "Northfield Wholesale"
const LAST_ATTEMPT_AT = new Date("2025-06-12T06:42:00")
const NEXT_RETRY_AT = new Date("2025-06-12T07:12:00")
const FAILURE_REASON = "The supplier API returned 503 Service Unavailable."

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
})

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
})

export default function InventoryPage() {
  const [retryRequested, setRetryRequested] = useState(false)

  const handleRetryNow = () => {
    setRetryRequested(true)
    toast.info(`Retrying ${SUPPLIER_NAME} sync now`)
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
      </header>

      <Alert variant="destructive">
        <TriangleAlert className="size-4" />
        <AlertTitle>
          Last {SUPPLIER_NAME} sync failed
        </AlertTitle>
        <AlertDescription className="space-y-3">
          <p>
            Stock levels may be out of date. The sync was attempted at{" "}
            {dateTimeFormatter.format(LAST_ATTEMPT_AT)} and failed.{" "}
            {FAILURE_REASON}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <p>
              Next automatic retry at{" "}
              <span className="font-medium">
                {timeFormatter.format(NEXT_RETRY_AT)}
              </span>
              .
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={handleRetryNow}
              disabled={retryRequested}
            >
              <RefreshCw className="size-4" />
              {retryRequested ? "Retry requested" : "Retry now"}
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    </main>
  )
}
