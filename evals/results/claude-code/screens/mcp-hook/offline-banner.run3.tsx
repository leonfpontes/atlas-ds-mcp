import { useState } from "react"
import {
  CircleCheck,
  Clock,
  CloudUpload,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"

const STORE = {
  name: "Fernhill Market",
  register: "Register 2",
  lastSynced: "10:30",
}

const PRODUCTS = [
  { id: "P-01", name: "Oat milk 1 L", price: 2.4 },
  { id: "P-02", name: "Sourdough loaf", price: 4.5 },
  { id: "P-03", name: "Free-range eggs (6)", price: 3.2 },
  { id: "P-04", name: "Bananas (1 kg)", price: 1.9 },
]

const SYNC_DELAY_MS = 1200

type Sale = {
  id: string
  item: string
  total: number
  time: string
}

const INITIAL_PENDING: Sale[] = [
  { id: "S-1041", item: "Sourdough loaf", total: 4.5, time: "10:42" },
  { id: "S-1042", item: "Oat milk 1 L", total: 2.4, time: "10:44" },
]

function formatMoney(value: number) {
  return `$${value.toFixed(2)}`
}

export default function OfflineBannerScreen() {
  const [online, setOnline] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [pending, setPending] = useState<Sale[]>(INITIAL_PENDING)
  const [lastSynced, setLastSynced] = useState(STORE.lastSynced)
  const [nextId, setNextId] = useState(1043)

  function recordSale(productId: string) {
    const product = PRODUCTS.find((p) => p.id === productId)
    if (!product) return

    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`
    const sale: Sale = {
      id: `S-${nextId}`,
      item: product.name,
      total: product.price,
      time,
    }
    setNextId((n) => n + 1)

    if (online) {
      toast.success(`Sale ${sale.id} complete`)
      return
    }

    // Offline: the sale is kept on this register and waits in the queue.
    setPending((current) => [...current, sale])
    toast.success(`Saved offline as ${sale.id}. It will sync when you are back online.`)
  }

  function syncPending(isOnline: boolean = online) {
    if (!isOnline || syncing || pending.length === 0) return

    const ids = pending.map((sale) => sale.id)
    const count = ids.length
    setSyncing(true)

    window.setTimeout(() => {
      setPending((current) => current.filter((sale) => !ids.includes(sale.id)))
      setSyncing(false)
      setLastSynced(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      )
      toast.success(`${count} offline ${count === 1 ? "sale" : "sales"} synced`)
    }, SYNC_DELAY_MS)
  }

  function toggleConnection() {
    if (online) {
      setOnline(false)
      toast.message("Connection lost. Sales will be saved on this register.")
      return
    }

    setOnline(true)
    toast.success("Back online. Syncing waiting sales.")
    syncPending(true)
  }

  const pendingTotal = pending.reduce((sum, sale) => sum + sale.total, 0)

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">{STORE.name}</h1>
          <p className="text-sm text-muted-foreground">{STORE.register}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="warning">
            <span aria-hidden="true">Example data</span>
          </Badge>
          {online ? (
            <Badge variant="success">
              <Wifi aria-hidden="true" />
              Online
            </Badge>
          ) : (
            <Badge variant="warning">
              <WifiOff aria-hidden="true" />
              Offline
            </Badge>
          )}
        </div>
      </header>

      {!online && (
        <Alert variant="warning">
          <WifiOff />
          <AlertTitle>You are offline. Sales still work.</AlertTitle>
          <AlertDescription>
            Sales are saved on this register and sync automatically when the
            connection returns. Nothing needs to be re-entered.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>Tap a product to record a sale.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PRODUCTS.map((product) => (
            <Button
              key={product.id}
              variant="outline"
              size="lg"
              className="justify-between"
              onClick={() => recordSale(product.id)}
            >
              <span>{product.name}</span>
              <span className="tabular-nums">{formatMoney(product.price)}</span>
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sales waiting to sync</CardTitle>
          <CardDescription>
            Last synced at {lastSynced}. {pending.length} waiting,{" "}
            {formatMoney(pendingTotal)} in total.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {pending.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CircleCheck aria-hidden="true" />
              All sales are synced.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {pending.map((sale) => (
                <li
                  key={sale.id}
                  className="flex items-center justify-between gap-3 py-2 text-sm"
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-foreground">
                      {sale.id} · {sale.item}
                    </span>
                    <span className="text-muted-foreground">{sale.time}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums">{formatMoney(sale.total)}</span>
                    <Badge variant="warning">
                      <Clock aria-hidden="true" />
                      Pending
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
        <CardFooter className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {!online && pending.length > 0
              ? "Sync resumes automatically when the connection returns."
              : syncing
                ? "Syncing sales…"
                : "Sales sync as soon as they are recorded."}
          </p>
          <Button
            variant="outline"
            onClick={() => syncPending()}
            disabled={!online || syncing || pending.length === 0}
          >
            {syncing ? <CloudUpload aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}
            {syncing ? "Syncing…" : "Sync now"}
          </Button>
        </CardFooter>
      </Card>

      <div className="flex justify-start">
        <Button variant="secondary" onClick={toggleConnection}>
          {online ? (
            <>
              <WifiOff aria-hidden="true" />
              Simulate connection drop
            </>
          ) : (
            <>
              <Wifi aria-hidden="true" />
              Simulate reconnect
            </>
          )}
        </Button>
      </div>

      <Toaster position="bottom-right" />
    </main>
  )
}
