import { useState } from "react"
import {
  CircleCheck,
  CloudOff,
  LoaderCircle,
  Minus,
  Plus,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Toaster } from "@/components/ui/sonner"

type Product = {
  id: string
  name: string
  price: number
}

type SaleStatus = "queued" | "syncing" | "synced"

type Sale = {
  id: string
  time: string
  items: number
  total: number
  status: SaleStatus
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Sourdough loaf", price: 6.5 },
  { id: "p2", name: "Oat milk 1 L", price: 3.2 },
  { id: "p3", name: "Free-range eggs (12)", price: 5.8 },
  { id: "p4", name: "Cheddar, 400 g", price: 7.4 },
  { id: "p5", name: "Apples, 1 kg", price: 4.1 },
  { id: "p6", name: "Dark roast coffee", price: 11.9 },
]

// Newest first
const INITIAL_SALES: Sale[] = [
  { id: "#1039", time: "09:40", items: 1, total: 11.9, status: "synced" },
  { id: "#1038", time: "09:12", items: 3, total: 15.5, status: "synced" },
]

const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n)

const timeNow = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

function SaleStatusBadge({ status }: { status: SaleStatus }) {
  if (status === "queued") {
    return (
      <Badge variant="warning">
        <CloudOff />
        Saved offline
      </Badge>
    )
  }
  if (status === "syncing") {
    return (
      <Badge variant="info">
        <LoaderCircle className="animate-spin" />
        Syncing
      </Badge>
    )
  }
  return (
    <Badge variant="success">
      <CircleCheck />
      Synced
    </Badge>
  )
}

export default function FernhillPosScreen() {
  const [online, setOnline] = useState(true)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES)
  const [nextNumber, setNextNumber] = useState(1040)

  const lines = PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0)
  const itemCount = lines.reduce((sum, p) => sum + cart[p.id], 0)
  const cartTotal = lines.reduce((sum, p) => sum + p.price * cart[p.id], 0)
  const queuedCount = sales.filter((s) => s.status === "queued").length

  function changeQty(id: string, delta: number) {
    setCart((prev) => {
      const next = { ...prev }
      const qty = (prev[id] ?? 0) + delta
      if (qty <= 0) {
        delete next[id]
      } else {
        next[id] = qty
      }
      return next
    })
  }

  function syncQueued() {
    const ids = sales.filter((s) => s.status === "queued").map((s) => s.id)
    if (ids.length === 0) return

    setSales((prev) =>
      prev.map((s) => (ids.includes(s.id) ? { ...s, status: "syncing" } : s))
    )

    window.setTimeout(() => {
      setSales((prev) =>
        prev.map((s) => (ids.includes(s.id) ? { ...s, status: "synced" } : s))
      )
      toast.success(
        `${ids.length} saved ${ids.length === 1 ? "sale" : "sales"} synced`
      )
    }, 1500)
  }

  function toggleConnection() {
    if (online) {
      setOnline(false)
      toast("Connection lost. Keep selling; sales will sync later.")
    } else {
      setOnline(true)
      syncQueued()
    }
  }

  function charge() {
    if (itemCount === 0) return

    const id = `#${nextNumber}`
    const sale: Sale = {
      id,
      time: timeNow(),
      items: itemCount,
      total: cartTotal,
      status: online ? "syncing" : "queued",
    }

    setSales((prev) => [sale, ...prev])
    setNextNumber((n) => n + 1)
    setCart({})

    if (online) {
      window.setTimeout(() => {
        setSales((prev) =>
          prev.map((s) => (s.id === id ? { ...s, status: "synced" } : s))
        )
      }, 1200)
      toast.success(`Sale ${id} paid`)
    } else {
      toast.success(`Sale ${id} saved on this register`)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Fernhill Market</h1>
            <p className="text-sm text-muted-foreground">Register 2 · Cashier Maya</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="warning">Example data</Badge>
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

        {!online && (
          <Alert variant="warning">
            <WifiOff />
            <AlertTitle>Offline: you can keep selling</AlertTitle>
            <AlertDescription>
              Sales are saved on this register and sync automatically when the
              connection returns. {queuedCount}{" "}
              {queuedCount === 1 ? "sale is" : "sales are"} waiting to sync.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Products</CardTitle>
              <CardDescription>Select a product to add it to the sale</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {PRODUCTS.map((p) => (
                <Button
                  key={p.id}
                  variant="outline"
                  className="h-auto flex-col items-start gap-1 whitespace-normal p-3 text-left"
                  onClick={() => changeQty(p.id, 1)}
                >
                  <span className="font-medium">{p.name}</span>
                  <span className="text-muted-foreground">{money(p.price)}</span>
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Current sale</CardTitle>
              <CardDescription>
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {lines.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No items yet. Select a product to start a sale.
                </p>
              ) : (
                lines.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {money(p.price * cart[p.id])}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove one ${p.name}`}
                        onClick={() => changeQty(p.id, -1)}
                      >
                        <Minus />
                      </Button>
                      <span className="w-6 text-center text-sm tabular-nums">
                        {cart[p.id]}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Add one ${p.name}`}
                        onClick={() => changeQty(p.id, 1)}
                      >
                        <Plus />
                      </Button>
                    </div>
                  </div>
                ))
              )}
              <div className="flex justify-between border-t pt-3 font-medium">
                <span>Total</span>
                <span className="tabular-nums">{money(cartTotal)}</span>
              </div>
            </CardContent>
            <CardFooter className="flex-col items-stretch gap-2">
              <Button size="lg" onClick={charge} disabled={itemCount === 0}>
                Charge {money(cartTotal)}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                {itemCount === 0
                  ? "Add an item to charge."
                  : online
                    ? "Paid and synced now."
                    : "Offline: saved on this register until sync."}
              </p>
            </CardFooter>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sales on this register</CardTitle>
            <CardDescription>
              {queuedCount > 0
                ? `${queuedCount} ${queuedCount === 1 ? "sale" : "sales"} waiting to sync`
                : "All sales are synced"}
            </CardDescription>
            <CardAction>
              <Button
                variant="outline"
                onClick={syncQueued}
                disabled={!online || queuedCount === 0}
              >
                <RefreshCw />
                Sync now
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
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
                {sales.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.id}</TableCell>
                    <TableCell>{s.time}</TableCell>
                    <TableCell className="text-right tabular-nums">{s.items}</TableCell>
                    <TableCell className="text-right tabular-nums">{money(s.total)}</TableCell>
                    <TableCell>
                      <SaleStatusBadge status={s.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter>
            <p className="text-sm text-muted-foreground">
              {!online
                ? "Sync is paused until the connection returns. Sales keep their order."
                : queuedCount === 0
                  ? "Nothing to sync."
                  : "Syncing in order."}
            </p>
          </CardFooter>
        </Card>
      </div>
      <Toaster position="bottom-right" />
    </div>
  )
}
