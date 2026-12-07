import { useEffect, useState } from "react"
import { AlertCircle, Clock, RefreshCw, Store } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const STORE_NAME = "Fernhill Market"
const SUPPLIER_NAME = "Northvale Produce Co."
const RETRY_INTERVAL_MINUTES = 30
const INITIAL_LAST_ATTEMPT_AT = Date.now() - 42 * 60 * 1000
const INITIAL_LAST_SUCCESS_AT = Date.now() - 3 * 60 * 60 * 1000
const INITIAL_ITEM_COUNT = 1284
const INITIAL_LOW_STOCK_COUNT = 17

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
})

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

function formatTime(timestamp: number) {
  return timeFormatter.format(timestamp)
}

function formatDateTime(timestamp: number) {
  return dateTimeFormatter.format(timestamp)
}

function minutesUntil(timestamp: number, now: number) {
  return Math.max(0, Math.ceil((timestamp - now) / 60_000))
}

export default function InventoryPage() {
  const [now, setNow] = useState(() => Date.now())
  const [lastAttemptAt, setLastAttemptAt] = useState(INITIAL_LAST_ATTEMPT_AT)
  const [nextRetryAt, setNextRetryAt] = useState(
    () => INITIAL_LAST_ATTEMPT_AT + RETRY_INTERVAL_MINUTES * 60_000
  )
  const [lastSuccessAt] = useState(INITIAL_LAST_SUCCESS_AT)
  const [syncFailed, setSyncFailed] = useState(true)
  const [isRetrying, setIsRetrying] = useState(false)

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const handleRetry = () => {
    setIsRetrying(true)
    toast.info(`Retrying sync with ${SUPPLIER_NAME}…`)

    window.setTimeout(() => {
      const attemptedAt = Date.now()
      setIsRetrying(false)
      setLastAttemptAt(attemptedAt)
      setNow(attemptedAt)
      setNextRetryAt(attemptedAt + RETRY_INTERVAL_MINUTES * 60_000)
      setSyncFailed(true)
      toast.error(
        `Sync failed again. Next retry at ${formatTime(
          attemptedAt + RETRY_INTERVAL_MINUTES * 60_000
        )}.`
      )
    }, 1500)
  }

  const minutesToRetry = minutesUntil(nextRetryAt, now)

  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Store className="size-4" aria-hidden="true" />
          <span>{STORE_NAME}</span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
            <p className="text-sm text-muted-foreground">
              Stock levels across the sales floor and back room.
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex flex-col items-end">
              <span className="text-muted-foreground">Items tracked</span>
              <span className="font-medium tabular-nums">
                {INITIAL_ITEM_COUNT.toLocaleString()}
              </span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-muted-foreground">Low stock</span>
              <span className="font-medium tabular-nums">
                {INITIAL_LOW_STOCK_COUNT}
              </span>
            </div>
          </div>
        </div>
      </header>

      {syncFailed ? (
        <Alert variant="destructive" role="alert">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertTitle className="flex flex-wrap items-center gap-2">
            Supplier sync failed
            <Badge variant="destructive">Action may be needed</Badge>
          </AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <p>
              The last sync with {SUPPLIER_NAME} did not complete. Stock counts
              shown below may be out of date. Your last successful sync was at{" "}
              {formatDateTime(lastSuccessAt)}.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5" aria-hidden="true" />
                  Last attempt {formatTime(lastAttemptAt)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                  {minutesToRetry > 0
                    ? `Retrying in ${minutesToRetry} min at ${formatTime(
                        nextRetryAt
                      )}`
                    : "Retry is due now"}
                </span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={handleRetry}
                disabled={isRetrying}
              >
                <RefreshCw
                  className={isRetrying ? "size-4 animate-spin" : "size-4"}
                  aria-hidden="true"
                />
                {isRetrying ? "Retrying…" : "Retry now"}
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  )
}
