import { useState } from "react"
import { CircleAlert, Plus, RefreshCw, X } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription, AlertAction } from "@/components/ui/alert"
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"

const SYNC_FAILURE = {
  supplier: "Greenvale Produce Co.",
  failedAt: "2025-06-12T09:42:00",
  failedAtLabel: "today at 9:42 AM",
  reason: "the supplier's catalogue server did not respond within 30 seconds",
  nextRetryAt: "2025-06-12T10:12:00",
  nextRetryLabel: "10:12 AM",
  minutesUntilRetry: 18,
  lastSuccessAt: "2025-06-12T06:00:00",
  lastSuccessLabel: "today at 6:00 AM",
}

const INVENTORY_SUMMARY = [
  { label: "Products tracked", value: "1,284" },
  { label: "Low stock", value: "37" },
  { label: "Out of stock", value: "9" },
  { label: "Stock value", value: "$48,920" },
]

export default function InventoryPageTop() {
  const [bannerVisible, setBannerVisible] = useState(true)
  const [retrying, setRetrying] = useState(false)

  function handleRetry() {
    setRetrying(true)
    toast.success(`Sync with ${SYNC_FAILURE.supplier} started`)
    window.setTimeout(() => setRetrying(false), 1500)
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <Toaster />

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Fernhill Market</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Inventory</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Inventory</h1>
          <p className="text-sm text-muted-foreground">
            Stock levels across the store, updated from supplier catalogues. Last successful sync{" "}
            <time dateTime={SYNC_FAILURE.lastSuccessAt}>{SYNC_FAILURE.lastSuccessLabel}</time>.
          </p>
        </div>
        <Button>
          <Plus aria-hidden="true" />
          Add product
        </Button>
      </header>

      {bannerVisible && (
        <Alert variant="destructive">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>Supplier sync failed</AlertTitle>
          <AlertDescription>
            <p>
              The sync with {SYNC_FAILURE.supplier} failed{" "}
              <time dateTime={SYNC_FAILURE.failedAt}>{SYNC_FAILURE.failedAtLabel}</time> because{" "}
              {SYNC_FAILURE.reason}. Stock and prices shown below are from{" "}
              <time dateTime={SYNC_FAILURE.lastSuccessAt}>{SYNC_FAILURE.lastSuccessLabel}</time>.
            </p>
            <p>
              It will retry automatically at{" "}
              <time dateTime={SYNC_FAILURE.nextRetryAt} className="font-medium">
                {SYNC_FAILURE.nextRetryLabel}
              </time>{" "}
              (in {SYNC_FAILURE.minutesUntilRetry} minutes), or you can retry now.
            </p>
          </AlertDescription>
          <AlertAction>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleRetry} disabled={retrying}>
                <RefreshCw aria-hidden="true" className={retrying ? "animate-spin" : undefined} />
                {retrying ? "Retrying sync…" : "Retry sync now"}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Dismiss"
                onClick={() => setBannerVisible(false)}
              >
                <X />
              </Button>
            </div>
          </AlertAction>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Stock overview</CardTitle>
          <CardDescription>As of the last successful sync</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
            {INVENTORY_SUMMARY.map((item) => (
              <div key={item.label} className="flex flex-col gap-1 border-l border-border pl-4">
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="text-2xl font-semibold tabular-nums text-foreground">{item.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
