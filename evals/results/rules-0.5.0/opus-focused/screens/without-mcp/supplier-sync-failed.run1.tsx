import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Loader2,
  Package,
  PackageX,
  Plus,
  RefreshCw,
  TrendingDown,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const STORE_NAME = "Fernhill Market";

const SYNC_FAILURE = {
  supplier: "Green Valley Produce Co.",
  failedMinutesAgo: 18,
  retryInMinutes: 12,
  attempts: 3,
  maxAttempts: 5,
  affectedSkus: 128,
  errorCode: "AUTH_TOKEN_EXPIRED",
  errorMessage:
    "The supplier rejected our credentials. Their API token may have expired or been rotated.",
  lastSuccessfulHoursAgo: 6,
};

const STATS = [
  { label: "Total SKUs", value: "2,486", icon: Package, hint: "Across 14 categories" },
  { label: "Low stock", value: "37", icon: TrendingDown, hint: "Below reorder point" },
  { label: "Out of stock", value: "9", icon: PackageX, hint: "Needs reorder today" },
  { label: "Incoming deliveries", value: "6", icon: Truck, hint: "Expected this week" },
];

type SyncStatus = "failed" | "retrying" | "synced";

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

function formatCountdown(ms: number) {
  if (ms <= 0) return "any moment now";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `in ${seconds}s`;
  return `in ${minutes} min ${seconds.toString().padStart(2, "0")}s`;
}

export default function InventoryPageHeader() {
  const [mountedAt] = useState(() => Date.now());
  const failedAt = new Date(mountedAt - SYNC_FAILURE.failedMinutesAgo * 60_000);
  const nextRetryAt = new Date(mountedAt + SYNC_FAILURE.retryInMinutes * 60_000);
  const lastSuccessAt = new Date(
    mountedAt - SYNC_FAILURE.lastSuccessfulHoursAgo * 3_600_000,
  );

  const [now, setNow] = useState(() => Date.now());
  const [status, setStatus] = useState<SyncStatus>("failed");
  const [dismissed, setDismissed] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [syncedAt, setSyncedAt] = useState<Date | null>(null);

  useEffect(() => {
    if (status !== "failed") return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [status]);

  const handleRetryNow = () => {
    setStatus("retrying");
    window.setTimeout(() => {
      setStatus("synced");
      setSyncedAt(new Date());
      setDismissed(false);
      toast.success("Supplier sync complete", {
        description: `${SYNC_FAILURE.affectedSkus} items from ${SYNC_FAILURE.supplier} are up to date.`,
      });
    }, 1800);
  };

  const handleDismiss = () => {
    setDismissed(true);
    toast("Banner hidden", {
      description: "The sync is still failing. Use the status badge to see it again.",
    });
  };

  const showBanner = status !== "synced" && !dismissed;

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">{STORE_NAME}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Inventory</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
              {status === "synced" ? (
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Synced
                </Badge>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 hover:bg-transparent"
                  onClick={() => setDismissed(false)}
                  disabled={!dismissed}
                  aria-label={
                    dismissed ? "Supplier sync failed. Show details" : "Supplier sync failed"
                  }
                >
                  <Badge variant="destructive" className="gap-1">
                    <AlertTriangle className="size-3.5" aria-hidden="true" />
                    {status === "retrying" ? "Syncing…" : "Sync failed"}
                  </Badge>
                </Button>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {status === "synced" && syncedAt
                ? `Stock levels updated at ${timeFormatter.format(syncedAt)}.`
                : `Stock levels last confirmed at ${timeFormatter.format(lastSuccessAt)}.`}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => toast("Export started", { description: "We'll email you the CSV shortly." })}
            >
              <Download aria-hidden="true" />
              Export
            </Button>
            <Button onClick={() => toast("Opening new item form")}>
              <Plus aria-hidden="true" />
              Add item
            </Button>
          </div>
        </div>
      </div>

      {showBanner && (
        <Alert variant="destructive" className="relative pr-12">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>Supplier sync with {SYNC_FAILURE.supplier} failed</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <p>
              The sync at {timeFormatter.format(failedAt)} didn't go through, so stock levels
              for {SYNC_FAILURE.affectedSkus} items may be out of date.{" "}
              {status === "retrying" ? (
                <span className="font-medium">Retrying now…</span>
              ) : (
                <span className="font-medium">
                  We'll retry automatically at {timeFormatter.format(nextRetryAt)}{" "}
                  <span aria-hidden="true">
                    ({formatCountdown(nextRetryAt.getTime() - now)})
                  </span>
                  .
                </span>
              )}
            </p>

            {showDetails && (
              <dl
                id="sync-failure-details"
                className="grid gap-x-6 gap-y-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm sm:grid-cols-2"
              >
                <div>
                  <dt className="text-muted-foreground">Reason</dt>
                  <dd className="text-foreground">{SYNC_FAILURE.errorMessage}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Error code</dt>
                  <dd className="font-mono text-foreground">{SYNC_FAILURE.errorCode}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Attempts</dt>
                  <dd className="text-foreground">
                    {SYNC_FAILURE.attempts} of {SYNC_FAILURE.maxAttempts} automatic retries used
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Last successful sync</dt>
                  <dd className="text-foreground">
                    {timeFormatter.format(lastSuccessAt)} ({SYNC_FAILURE.lastSuccessfulHoursAgo}{" "}
                    hours ago)
                  </dd>
                </div>
              </dl>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={handleRetryNow} disabled={status === "retrying"}>
                {status === "retrying" ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw aria-hidden="true" />
                )}
                {status === "retrying" ? "Retrying…" : "Retry now"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowDetails((v) => !v)}
                aria-expanded={showDetails}
                aria-controls="sync-failure-details"
              >
                {showDetails ? (
                  <ChevronUp aria-hidden="true" />
                ) : (
                  <ChevronDown aria-hidden="true" />
                )}
                {showDetails ? "Hide details" : "View details"}
              </Button>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="size-3.5" aria-hidden="true" />
                Failed {SYNC_FAILURE.failedMinutesAgo} min ago
              </span>
            </div>
          </AlertDescription>

          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-2 size-8"
            onClick={handleDismiss}
            aria-label="Dismiss sync failure banner"
          >
            <X aria-hidden="true" />
          </Button>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <span className="text-2xl font-semibold tabular-nums">{stat.value}</span>
                  <span className="text-xs text-muted-foreground">{stat.hint}</span>
                </div>
                <div className="rounded-md bg-muted p-2 text-muted-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
