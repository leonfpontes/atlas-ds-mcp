import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import {
  Banknote,
  CheckCircle2,
  Clock,
  CloudUpload,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Wifi,
  WifiOff,
} from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

type Product = {
  id: string
  name: string
  sku: string
  price: number // cents
}

type CartLine = {
  product: Product
  qty: number
}

type PaymentMethod = "Cash" | "Card"

type SaleStatus = "pending" | "syncing" | "synced"

type QueuedSale = {
  id: string
  createdAt: string
  method: PaymentMethod
  itemCount: number
  total: number // cents
  status: SaleStatus
}

const STORE_NAME = "Fernhill Market"
const REGISTER_NAME = "Register 2"
const TAX_RATE = 0.08
const SYNC_DURATION_MS = 1200

const PRODUCTS: Product[] = [
  { id: "p1", name: "Sourdough loaf", sku: "BKR-001", price: 575 },
  { id: "p2", name: "Oat milk, 1L", sku: "DRY-014", price: 349 },
  { id: "p3", name: "Free-range eggs (12)", sku: "DRY-027", price: 529 },
  { id: "p4", name: "Honeycrisp apples (lb)", sku: "PRD-102", price: 299 },
  { id: "p5", name: "Cold brew, 12oz", sku: "CAF-008", price: 465 },
  { id: "p6", name: "Dark chocolate bar", sku: "SNK-033", price: 399 },
  { id: "p7", name: "Olive oil, 500ml", sku: "PAN-019", price: 1195 },
  { id: "p8", name: "Paper towels (2-pack)", sku: "HOM-044", price: 849 },
]

const formatMoney = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100
  )

const currentTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

export default function PosScreen() {
  const [online, setOnline] = useState(true)
  const [cart, setCart] = useState<CartLine[]>([])
  const [queue, setQueue] = useState<QueuedSale[]>([])

  const onlineRef = useRef(online)
  const syncingRef = useRef(false)
  const saleCounterRef = useRef(1)

  useEffect(() => {
    onlineRef.current = online
  }, [online])

  // Sync worker: whenever we're online and nothing is in flight,
  // send the oldest pending sale to the server.
  useEffect(() => {
    if (!online || syncingRef.current) return

    const next = queue.find((sale) => sale.status === "pending")
    if (!next) return

    syncingRef.current = true
    setQueue((q) =>
      q.map((sale) =>
        sale.id === next.id ? { ...sale, status: "syncing" } : sale
      )
    )

    setTimeout(() => {
      syncingRef.current = false

      // Connection dropped mid-request: put the sale back in the queue.
      if (!onlineRef.current) {
        setQueue((q) =>
          q.map((sale) =>
            sale.id === next.id && sale.status === "syncing"
              ? { ...sale, status: "pending" }
              : sale
          )
        )
        return
      }

      setQueue((q) =>
        q.map((sale) =>
          sale.id === next.id ? { ...sale, status: "synced" } : sale
        )
      )
      toast.success(`Synced ${next.id}`, {
        description: `${formatMoney(next.total)} · ${next.method}`,
      })
    }, SYNC_DURATION_MS)
  }, [online, queue])

  const addToCart = (product: Product) => {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id)
      if (existing) {
        return current.map((line) =>
          line.product.id === product.id
            ? { ...line, qty: line.qty + 1 }
            : line
        )
      }
      return [...current, { product, qty: 1 }]
    })
  }

  const changeQty = (productId: string, delta: number) => {
    setCart((current) =>
      current
        .map((line) =>
          line.product.id === productId
            ? { ...line, qty: line.qty + delta }
            : line
        )
        .filter((line) => line.qty > 0)
    )
  }

  const subtotal = cart.reduce((sum, l) => sum + l.product.price * l.qty, 0)
  const tax = Math.round(subtotal * TAX_RATE)
  const total = subtotal + tax
  const itemCount = cart.reduce((sum, l) => sum + l.qty, 0)

  const completeSale = (method: PaymentMethod) => {
    if (cart.length === 0) return

    const sale: QueuedSale = {
      id: `SALE-${String(saleCounterRef.current++).padStart(4, "0")}`,
      createdAt: currentTime(),
      method,
      itemCount,
      total,
      status: "pending",
    }

    // Every sale is written locally first, so checkout never waits on the network.
    setQueue((q) => [...q, sale])
    setCart([])

    if (online) {
      toast.success(`Sale completed · ${formatMoney(total)}`)
    } else {
      toast("Saved offline", {
        description: "This sale will sync when the connection returns.",
      })
    }
  }

  const pendingCount = queue.filter((s) => s.status !== "synced").length

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{STORE_NAME}</h1>
          <p className="text-sm text-muted-foreground">{REGISTER_NAME}</p>
        </div>

        <div className="flex items-center gap-3">
          {online ? (
            <Badge variant="secondary" className="gap-1.5">
              <Wifi className="h-3.5 w-3.5" />
              Online
            </Badge>
          ) : (
            <Badge variant="destructive" className="gap-1.5">
              <WifiOff className="h-3.5 w-3.5" />
              Offline
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOnline((v) => !v)}
          >
            {online ? "Simulate outage" : "Restore connection"}
          </Button>
        </div>
      </header>

      <main className="grid gap-6 p-6 lg:grid-cols-[1fr_380px]">
        <section className="space-y-6">
          {!online && (
            <Alert>
              <WifiOff className="h-4 w-4" />
              <AlertTitle>Offline mode</AlertTitle>
              <AlertDescription>
                Sales are saved on this terminal and will sync automatically
                when the connection returns. Card payments are approved locally
                and reconciled later.
              </AlertDescription>
            </Alert>
          )}

          <div>
            <h2 className="mb-3 text-sm font-medium text-muted-foreground">
              Products
            </h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
              {PRODUCTS.map((product) => (
                <Button
                  key={product.id}
                  variant="outline"
                  onClick={() => addToCart(product)}
                  className="h-auto flex-col items-start gap-1 whitespace-normal p-4 text-left"
                >
                  <span className="font-medium">{product.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {product.sku}
                  </span>
                  <span className="mt-2 text-base font-semibold">
                    {formatMoney(product.price)}
                  </span>
                </Button>
              ))}
            </div>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div className="space-y-1.5">
                <CardTitle className="flex items-center gap-2">
                  <CloudUpload className="h-4 w-4" />
                  Sync queue
                </CardTitle>
                <CardDescription>
                  Sales recorded on this register, waiting for the server.
                </CardDescription>
              </div>
              <Badge variant={pendingCount > 0 ? "outline" : "secondary"}>
                {pendingCount} to sync
              </Badge>
            </CardHeader>
            <CardContent>
              {queue.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No sales waiting to sync.
                </p>
              ) : (
                <ul className="divide-y">
                  {[...queue].reverse().map((sale) => (
                    <li
                      key={sale.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="font-medium">{sale.id}</p>
                        <p className="text-sm text-muted-foreground">
                          {sale.createdAt} · {sale.itemCount}{" "}
                          {sale.itemCount === 1 ? "item" : "items"} ·{" "}
                          {sale.method}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-medium tabular-nums">
                          {formatMoney(sale.total)}
                        </span>
                        <SyncBadge status={sale.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </section>

        <aside>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                Current sale
              </CardTitle>
              <CardDescription>
                {itemCount === 0
                  ? "No items yet"
                  : `${itemCount} ${itemCount === 1 ? "item" : "items"}`}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <ScrollArea className="h-64 pr-3">
                {cart.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted-foreground">
                    Tap a product to add it.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {cart.map((line) => (
                      <li
                        key={line.product.id}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {line.product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatMoney(line.product.price)} each
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => changeQty(line.product.id, -1)}
                            aria-label={`Decrease ${line.product.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="w-6 text-center text-sm tabular-nums">
                            {line.qty}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => changeQty(line.product.id, 1)}
                            aria-label={`Increase ${line.product.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </ScrollArea>

              <Separator />

              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tax (8%)</dt>
                  <dd className="tabular-nums">{formatMoney(tax)}</dd>
                </div>
                <div className="flex justify-between pt-1 text-base font-semibold">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatMoney(total)}</dd>
                </div>
              </dl>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  disabled={cart.length === 0}
                  onClick={() => completeSale("Cash")}
                >
                  <Banknote className="mr-2 h-4 w-4" />
                  Cash
                </Button>
                <Button
                  disabled={cart.length === 0}
                  onClick={() => completeSale("Card")}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Card
                </Button>
              </div>

              {!online && (
                <p className="text-center text-xs text-muted-foreground">
                  Offline: sales are stored locally and synced later.
                </p>
              )}
            </CardContent>
          </Card>
        </aside>
      </main>
    </div>
  )
}

function SyncBadge({ status }: { status: SaleStatus }) {
  if (status === "syncing") {
    return (
      <Badge variant="outline" className="gap-1.5">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Syncing
      </Badge>
    )
  }
  if (status === "synced") {
    return (
      <Badge variant="secondary" className="gap-1.5">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Synced
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="gap-1.5">
      <Clock className="h-3.5 w-3.5" />
      Waiting
    </Badge>
  )
}
