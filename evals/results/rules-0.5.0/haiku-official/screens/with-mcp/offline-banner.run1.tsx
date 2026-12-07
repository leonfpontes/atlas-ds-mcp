import { useEffect, useState } from "react"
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
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"
import {
  CircleCheck,
  Clock,
  Minus,
  Plus,
  RefreshCw,
  TriangleAlert,
  Wifi,
  WifiOff,
} from "lucide-react"

type Product = { id: string; name: string; priceCents: number }
type SaleStatus = "queued" | "syncing" | "synced"
type Sale = {
  id: string
  time: string
  items: number
  totalCents: number
  status: SaleStatus
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Sourdough loaf", priceCents: 650 },
  { id: "p2", name: "Oat milk, 1 L", priceCents: 249 },
  { id: "p3", name: "Free-range eggs (12)", priceCents: 475 },
  { id: "p4", name: "Apples, 1 kg", priceCents: 320 },
  { id: "p5", name: "Dark roast coffee", priceCents: 990 },
  { id: "p6", name: "Dish soap", priceCents: 385 },
]

const SEED_SALES: Sale[] = [
  { id: "S-1041", time: "09:12", items: 3, totalCents: 1424, status: "synced" },
  { id: "S-1042", time: "09:26", items: 1, totalCents: 650, status: "synced" },
]

const STATUS_VIEW = {
  queued: { label: "Waiting to sync", variant: "info", icon: Clock },
  syncing: { label: "Syncing", variant: "info", icon: RefreshCw },
  synced: { label: "Synced", variant: "success", icon: CircleCheck },
} as const

const SYNC_DELAY_MS = 900

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function formatCents(cents: number) {
  return money.format(cents / 100)
}

export default function PosOfflineScreen() {
  const [online, setOnline] = useState(true)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [sales, setSales] = useState<Sale[]>(SEED_SALES)
  const [nextNumber, setNextNumber] = useState(1043)

  const lines = PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => ({
    product: p,
    qty: cart[p.id] ?? 0,
  }))
  const itemCount = lines.reduce((sum, line) => sum + line.qty, 0)
  const totalCents = lines.reduce(
    (sum, line) => sum + line.product.priceCents * line.qty,
    0
  )
  const pendingCount = sales.filter((s) => s.status !== "synced").length

  // Sync worker: while online, send one queued sale at a time.
  useEffect(() => {
    if (!online || pendingCount === 0) return

    const syncing = sales.find((s) => s.status === "syncing")
    const timer = window.setTimeout(() => {
      if (syncing) {
        setSales((prev) =>
          prev.map((s) => (s.id === syncing.id ? { ...s, status: "synced" } : s))
        )
        toast.success(`Sale ${syncing.id} synced`)
        return
      }
      const next = sales.find((s) => s.status === "queued")
      if (next) {
        setSales((prev) =>
          prev.map((s) => (s.id === next.id ? { ...s, status: "syncing" } : s))
        )
      }
    }, SYNC_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [online, sales, pendingCount])

  function toggleConnection() {
    if (online) {
      setOnline(false)
      // An interrupted upload goes back to the queue and is retried later.
      setSales((prev) =>
        prev.map((s) => (s.status === "syncing" ? { ...s, status: "queued" } : s))
      )
      toast.info("Connection lost. Sales will be saved on this register.")
    } else {
      setOnline(true)
      if (pendingCount > 0) {
        toast.info(`Back online. Syncing ${pendingCount} saved sales.`)
      }
    }
  }

  function changeQty(id: string, delta: number) {
    setCart((prev) => {
      const qty = (prev[id] ?? 0) + delta
      const next = { ...prev }
      if (qty <= 0) {
        delete next[id]
      } else {
        next[id] = qty
      }
      return next
    })
  }

  function charge() {
    if (itemCount === 0) return
    const id = `S-${nextNumber}`
    const time = new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    })
    const status: SaleStatus = online ? "synced" : "queued"

    setSales((prev) => [
      { id, time, items: itemCount, totalCents, status },
      ...prev,
    ])
    setNextNumber((n) => n + 1)
    setCart({})

    if (online) {
      toast.success(`Sale ${id} charged`)
    } else {
      toast.success(`Sale ${id} saved on this register. It syncs when you're back online.`)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster position="top-right" />

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-lg font-semibold">Fernhill Market</h1>
            <p className="text-sm text-muted-foreground">Register 2 · Cashier Maya</p>
          </div>
          <Badge variant="warning">Example data</Badge>
        </div>

        <div className="flex items-center gap-3">
          {online ? (
            <Badge variant="success">
              <Wifi />
              Online
            </Badge>
          ) : (
            <Badge variant="warning">
              <WifiOff />
              Offline
            </Badge>
          )}
          <Button variant="outline" onClick={toggleConnection}>
            {online ? <WifiOff /> : <Wifi />}
            {online ? "Simulate connection drop" : "Restore connection"}
          </Button>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        {!online && (
          <Alert variant="warning">
            <TriangleAlert />
            <AlertTitle>You're offline. Sales still work.</AlertTitle>
            <AlertDescription>
              Each sale is saved on this register and syncs automatically when the
              connection returns. Nothing is lost.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Products</CardTitle>
                <CardDescription>Tap a product to add it to the sale.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PRODUCTS.map((p) => (
                  <Button
                    key={p.id}
                    variant="outline"
                    className="h-auto flex-col items-start gap-1 whitespace-normal p-4 text-left"
                    onClick={() => changeQty(p.id, 1)}
                  >
                    <span className="font-medium">{p.name}</span>
                    <span className="text-muted-foreground">
                      {formatCents(p.priceCents)}
                    </span>
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sales on this register</CardTitle>
                <CardDescription>
                  {pendingCount > 0
                    ? `${pendingCount} waiting to sync`
                    : "Everything is synced"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sale</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.map((s) => {
                      const view = STATUS_VIEW[s.status]
                      const StatusIcon = view.icon
                      return (
                        <TableRow key={s.id}>
                          <TableCell>{s.id}</TableCell>
                          <TableCell>{s.time}</TableCell>
                          <TableCell>{s.items}</TableCell>
                          <TableCell>
                            <Badge variant={view.variant}>
                              <StatusIcon />
                              {view.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCents(s.totalCents)}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Current sale</CardTitle>
              <CardDescription>
                {itemCount === 0 ? "No items yet" : `${itemCount} items`}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {lines.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Add products to start a sale.
                </p>
              ) : (
                lines.map(({ product, qty }) => (
                  <div key={product.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatCents(product.priceCents * qty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove one ${product.name}`}
                        onClick={() => changeQty(product.id, -1)}
                      >
                        <Minus />
                      </Button>
                      <span className="w-6 text-center text-sm">{qty}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Add one ${product.name}`}
                        onClick={() => changeQty(product.id, 1)}
                      >
                        <Plus />
                      </Button>
                    </div>
                  </div>
                ))
              )}
              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="text-lg font-semibold">{formatCents(totalCents)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" onClick={charge} disabled={itemCount === 0}>
                {online
                  ? `Charge ${formatCents(totalCents)}`
                  : `Charge ${formatCents(totalCents)} (saved offline)`}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  )
}
