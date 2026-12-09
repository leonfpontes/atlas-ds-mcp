import { CircleAlert, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

const STORE_NAME = "Fernhill Market"
const PAGE_TITLE = "Inventory"
const PAGE_DESCRIPTION = "Stock levels across the sales floor and back room."

const SUPPLIER_SYNC = {
  supplier: "Northwood Produce",
  lastAttemptAt: "Today at 06:14",
  nextRetryAt: "Today at 07:14",
  retryIntervalMinutes: 60,
  failureReason: "The supplier price and stock feed did not respond.",
}

export default function InventoryPage() {
  const handleRetry = () => {
    toast("Sync retry started", {
      description: `Requesting the latest stock from ${SUPPLIER_SYNC.supplier}.`,
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold text-foreground">{PAGE_TITLE}</h1>
        <p className="text-sm text-muted-foreground">{PAGE_DESCRIPTION}</p>
      </header>

      <Alert variant="destructive">
        <CircleAlert />
        <AlertTitle>Last supplier sync failed</AlertTitle>
        <AlertDescription>
          <p>
            {SUPPLIER_SYNC.failureReason} Stock counts may be out of date for{" "}
            {SUPPLIER_SYNC.supplier}.
          </p>
          <p>
            Last attempt: {SUPPLIER_SYNC.lastAttemptAt}. Next automatic retry:{" "}
            {SUPPLIER_SYNC.nextRetryAt}, then every{" "}
            {SUPPLIER_SYNC.retryIntervalMinutes} minutes until it succeeds.
          </p>
        </AlertDescription>
        <AlertAction>
          <Button variant="outline" onClick={handleRetry}>
            <RefreshCw />
            Retry sync now
          </Button>
        </AlertAction>
      </Alert>
    </main>
  )
}
