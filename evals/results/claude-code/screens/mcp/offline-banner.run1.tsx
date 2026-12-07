import { useEffect, useState } from "react"
import { CircleCheck, Clock, RefreshCw, WifiOff } from "lucide-react"
import { toast } from "sonner"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const STORE = {
  name: "Fernhill Market",
  register: "Register 2",
}

const SYNC_DELAY_MS = 1200

const NEW_SALE = {
  items: 2,
  total: 12.75,
}

type SaleStatus = "waiting" | "synced"

type Sale = {
  id: string
  time: string
  items: number
  total: number
  status: SaleStatus
}

const INITIAL_SALES: Sale[] = [
  { id: "#2038", time: "09:14", items: 4, total: 31.2, status: "synced" },
  { id: "#2039", time: "09:37", items: 1, total: 4.5, status: "synced" },
  { id: "#2040", time: "10:02", items: 3, total: 18.4, status: "waiting" },
  { id: "#2041", time: "10:19", items: 6, total: 52.9, status: "waiting" },
  { id: "#2042", time: "10:31", items: 2, total: 9.99, status: "waiting" },
]

const NEXT_SALE_NUMBER = 2043

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function currentTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export default function OfflineBanner() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine
  )
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES)
  const [nextNumber, setNextNumber] = useState<number>(NEXT_SALE_NUMBER)
  const [syncing, setSyncing] = useState<boolean>(false)

  const waiting = sales.filter((sale) => sale.status === "waiting")
  const waitingCount = waiting.length
  const waitingTotal = waiting.reduce((sum, sale) => sum + sale.total, 0)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  async function syncWaitingSales() {
    const ids = waiting.map((sale) => sale.id)
    if (ids.length === 0) return

    setSyncing(true)
    // Stands in for the upload request to the sales service.
    await wait(SYNC_DELAY_MS)
    setSales((prev) =>
      prev.map((sale) =>
        ids.includes(sale.id) ? { ...sale, status: "synced" } : sale
      )
    )
    setSyncing(false)
    toast.success(
      ids.length === 1 ? "1 sale synced" : `${ids.length} sales synced`
    )
  }

  // Sync automatically when the connection is back and sales are waiting.
  useEffect(() => {
    if (isOnline && waitingCount > 0 && !syncing) {
      void syncWaitingSales()
    }
    // syncWaitingSales reads the current waiting list on each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, waitingCount, syncing])

  function recordSale() {
    const id = `#${nextNumber}`
    setNextNumber((n) => n + 1)
    setSales((prev) => [
      ...prev,
      {
        id,
        time: currentTime(),
        items: NEW_SALE.items,
        total: NEW_SALE.total,
        status: "waiting",
      },
    ])
    if (!isOnline) {
      toast(`Sale ${id} saved on this register`)
    }
  }

  const canSyncNow = isOnline && waitingCount > 0 && !syncing

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4">
      {!isOnline && (
        <Alert variant="warning">
          <WifiOff />
          <AlertTitle>You are offline. Sales keep working.</AlertTitle>
          <AlertDescription>
            Each sale is saved on {STORE.register} and syncs to {STORE.name}{" "}
            when the connection returns.{" "}
            {waitingCount > 0
              ? `${waitingCount} ${waitingCount === 1 ? "sale is" : "sales are"} waiting to sync.`
              : "No sales are waiting to sync."}
          </AlertDescription>
        </Alert>
      )}

      {isOnline && (syncing || waitingCount > 0) && (
        <Alert variant="info">
          <RefreshCw className={syncing ? "animate-spin" : undefined} />
          <AlertTitle>
            {syncing ? "Syncing sales" : "Back online"}
          </AlertTitle>
          <AlertDescription>
            {syncing
              ? `Sending ${waitingCount > 0 ? waitingCount : "your"} waiting ${waitingCount === 1 ? "sale" : "sales"} to ${STORE.name}.`
              : `${waitingCount} ${waitingCount === 1 ? "sale is" : "sales are"} waiting and will sync now.`}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{STORE.register}</CardTitle>
          <CardDescription>{STORE.name}</CardDescription>
          <CardAction className="flex items-center gap-2">
            <Badge variant="warning">Example data</Badge>
            {isOnline ? (
              <Badge variant="success">
                <CircleCheck />
                Online
              </Badge>
            ) : (
              <Badge variant="warning">
                <WifiOff />
                Offline
              </Badge>
            )}
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted-foreground">Waiting to sync</dt>
              <dd className="text-lg font-medium">{waitingCount}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Waiting total</dt>
              <dd className="text-lg font-medium">{money.format(waitingTotal)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Sales today</dt>
              <dd className="text-lg font-medium">{sales.length}</dd>
            </div>
          </dl>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sale</TableHead>
                <TableHead>Time</TableHead>
                <TableHead className="text-right">Items</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell>{sale.id}</TableCell>
                  <TableCell>{sale.time}</TableCell>
                  <TableCell className="text-right">{sale.items}</TableCell>
                  <TableCell className="text-right">{money.format(sale.total)}</TableCell>
                  <TableCell>
                    {sale.status === "synced" ? (
                      <Badge variant="success">
                        <CircleCheck />
                        Synced
                      </Badge>
                    ) : (
                      <Badge variant="warning">
                        <Clock />
                        Waiting to sync
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>

        <CardFooter className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => void syncWaitingSales()} disabled={!canSyncNow}>
            <RefreshCw className={syncing ? "animate-spin" : undefined} />
            {syncing ? "Syncing…" : "Sync now"}
          </Button>
          <Button onClick={recordSale}>Record sale</Button>
        </CardFooter>
      </Card>
    </div>
  )
}
