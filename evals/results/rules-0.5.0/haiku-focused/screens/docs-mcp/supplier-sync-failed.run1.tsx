import { useState } from "react"
import { CircleAlert, RefreshCw, Loader2 } from "lucide-react"
import { toast } from "sonner"
import {
  Alert,
  AlertTitle,
  AlertDescription,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const STORE = {
  name: "Fernhill Market",
  location: "Main store",
}

const SYNC = {
  supplier: "Northfield Produce",
  lastAttempt: "Today, 06:12",
  errorReason: "The supplier feed returned an authentication error.",
  nextRetry: "Today, 06:42",
  retryInMinutes: 30,
}

export default function InventoryPage() {
  const [isRetrying, setIsRetrying] = useState(false)

  function handleRetry() {
    setIsRetrying(true)
    toast.success("Sync retry started", {
      description: `Checking ${SYNC.supplier} for new stock levels.`,
    })
    window.setTimeout(() => setIsRetrying(false), 1500)
  }

  return (
    <div className="flex w-full flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          {STORE.name} · {STORE.location}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Inventory
        </h1>
      </header>

      <Alert variant="destructive" role="alert">
        <CircleAlert />
        <AlertTitle className="flex flex-wrap items-center gap-2">
          Last supplier sync failed
          <Badge variant="destructive">Sync failed</Badge>
        </AlertTitle>
        <AlertDescription className="flex flex-col gap-3">
          <p>
            Stock levels from {SYNC.supplier} are not up to date. Last attempt:{" "}
            {SYNC.lastAttempt}. {SYNC.errorReason}
          </p>
          <p>
            Next automatic retry: {SYNC.nextRetry} (in {SYNC.retryInMinutes}{" "}
            minutes).
          </p>
          <div>
            <Button
              variant="outline"
              size="default"
              onClick={handleRetry}
              disabled={isRetrying}
            >
              {isRetrying ? (
                <Loader2 className="animate-spin" />
              ) : (
                <RefreshCw />
              )}
              {isRetrying ? "Retrying sync…" : "Retry sync now"}
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  )
}
