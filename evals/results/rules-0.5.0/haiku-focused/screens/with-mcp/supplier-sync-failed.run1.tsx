import { useState } from "react"
import { CircleAlert, Clock, X } from "lucide-react"
import { Alert, AlertTitle, AlertDescription, AlertAction } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

const STORE_NAME = "Fernhill Market"
const SUPPLIER_NAME = "Northfield Wholesale"
const LAST_ATTEMPT = "Today at 06:00"
const NEXT_RETRY = "Today at 12:00"
const RETRY_IN = "in 2 h 14 min"

export default function InventoryPage() {
  const [bannerOpen, setBannerOpen] = useState(true)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Inventory</h1>
      </header>

      {bannerOpen && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Last supplier sync failed</AlertTitle>
          <AlertDescription>
            The sync with {SUPPLIER_NAME} failed at {LAST_ATTEMPT}. Stock counts may be out of date.
            <span className="mt-1 flex items-center gap-1.5 font-medium text-foreground">
              <Clock className="size-4" aria-hidden="true" />
              Next retry: {NEXT_RETRY} ({RETRY_IN})
            </span>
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
    </div>
  )
}
