import { useEffect, useRef, useState } from "react"
import { toast, Toaster } from "sonner"
import {
  Check,
  Clock,
  Minus,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

type Product = {
  id: string
  name: string
  category: string
  priceCents: number
}

type CartLine = {
  productId: string
  qty: number
}

type SaleStatus = "synced" | "pending"

type Sale = {
  id: string
  time: string
  lines: CartLine[]
  totalCents: number
  status: SaleStatus
}

const STORE = {
  name: "Fernhill Market",
  register: "Register 2",
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Oat milk 1L", category: "Dairy", priceCents: 329 },
  { id: "p2", name: "Sourdough loaf", category: "Bakery", priceCents: 549 },
  { id: "p3", name: "Free-range eggs (12)", category: "Dairy", priceCents: 438 },
  { id: "p4", name: "Honeycrisp apples (1lb)", category: "Produce", priceCents: 299 },
  { id: "p5", name: "Cold brew coffee", category: "Drinks", priceCents: 459 },
  { id: "p6", name: "Dark chocolate bar", category: "Snacks", priceCents: 275 },
  { id: "p7", name: "Olive oil 500ml", category: "Pantry", priceCents: 1190 },
  { id: "p8", name: "Sparkling water 6pk", category: "Drinks", priceCents: 599 },
]

const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.id, p]),
)

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  )

const totalOf = (lines: CartLine[]) =>
  lines.reduce((sum, l) => sum + PRODUCT_BY_ID[l.productId].priceCents * l.qty, 0)

const INITIAL_SALES: Sale[] = [
  {
    id: "S-1038",
    time: "09:12",
    lines: [{ productId: "p2", qty: 2 }],
    totalCents: totalOf([{ productId: "p2", qty: 2 }]),
    status: "synced",
  },
  {
    id: "S-1039",
    time: "09:20",
    lines: [{ productId: "p5", qty: 1 }, { productId: "p6", qty: 2 }],
    totalCents: totalOf([{ productId: "p5", qty: 1 }, { productId: "p6", qty: 2 }]),
    status: "synced",
  },
]

export default function PosOfflineScreen() {
  const [online, setOnline] = useState(true)
  const [cart, setCart] = useState<CartLine[]>([])
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES)
  const [syncing, setSyncing] = useState(false)
  const nextSaleNumber = useRef(1040)

  const pendingCount = sales.filter((s) => s.status === "pending").length
  const cartTotal = totalOf(cart)
  const cartCount = cart.reduce((n, l) => n + l.qty, 0)

  // Flush queued offline sales once the connection is back.
  useEffect(() => {
    if (!online || pendingCount === 0) return

    setSyncing(true)
    const timer = window.setTimeout(() => {
      setSales((prev) =>
        prev.map((s) => (s.status === "pending" ? { ...s, status: "synced" } : s)),
      )
      setSyncing(false)
      toast.success(
        `Synced ${pendingCount} offline sale${pendingCount === 1 ? "" : "s"}`,
      )
    }, 1500)

    return () => {
      window.clearTimeout(timer)
      setSyncing(false)
    }
  }, [online, pendingCount])

  function toggleConnection() {
    setOnline((prev) => {
      const next = !prev
      if (next) {
        toast.success("Connection restored")
      } else {
        toast.warning("Connection lost. Switched to offline mode.")
      }
      return next
    })
  }

  function addToCart(productId: string) {
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === productId)
      if (existing) {
        return prev.map((l) =>
          l.productId === productId ? { ...l, qty: l.qty + 1 } : l,
        )
      }
      return [...prev, { productId, qty: 1 }]
    })
  }

  function changeQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((l) => (l.productId === productId ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0),
    )
  }

  function clearCart() {
    setCart([])
  }

  function checkout() {
    if (cart.length === 0) return

    const id = `S-${nextSaleNumber.current++}`
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
    const status: SaleStatus = online ? "synced" : "pending"

    setSales((prev) => [
      { id, time, lines: cart, totalCents: cartTotal, status },
      ...prev,
    ])
    setCart([])

    if (online) {
      toast.success(`${id} charged ${money(cartTotal)}`)
    } else {
      toast(`${id} saved offline`, {
        description: "It will sync automatically when the connection returns.",
      })
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster richColors position="top-right" />

      <header className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold">{STORE.name}</h1>
          <p className="text-sm text-muted-foreground">{STORE.register}</p>
        </div>

        <div className="flex items-center gap-3">
          {online ? (
            <Badge variant="secondary" className="gap-1">
              <Wifi className="size-3" />
              Online
            </Badge>
          ) : (
            <Badge variant="destructive" className="gap-1">
              <WifiOff className="size-3" />
              Offline
            </Badge>
          )}
          <Button variant="outline" size="sm" onClick={toggleConnection}>
            {online ? "Simulate outage" : "Restore connection"}
          </Button>
        </div>
      </header>

      <main className="grid gap-6 p-6 lg:grid-cols-3">
        {!online && (
          <div className="lg:col-span-3">
            <Alert>
              <WifiOff className="size-4" />
              <AlertTitle>Offline mode</AlertTitle>
              <AlertDescription>
                Sales are saved on this register and will sync automatically when
                the connection returns.
                {pendingCount > 0 && ` ${pendingCount} sale${pendingCount === 1 ? "" : "s"} waiting to sync.`}
              </AlertDescription>
            </Alert>
          </div>
        )}

        {online && syncing && (
          <div className="lg:col-span-3">
            <Alert>
              <RefreshCw className="size-4 animate-spin" />
              <AlertTitle>Syncing</AlertTitle>
              <AlertDescription>
                Uploading {pendingCount} offline sale{pendingCount === 1 ? "" : "s"} to
                the server.
              </AlertDescription>
            </Alert>
          </div>
        )}

        <section className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold">Products</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {PRODUCTS.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => addToCart(product.id)}
                className="flex flex-col items-start gap-1 rounded-lg border bg-card p-4 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="text-xs text-muted-foreground">{product.category}</span>
                <span className="font-medium">{product.name}</span>
                <span className="mt-auto text-sm">{money(product.priceCents)}</span>
              </button>
            ))}
          </div>
        </section>

        <aside>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="size-5" />
                Current sale
              </CardTitle>
              <CardDescription>
                {cartCount === 0 ? "No items yet" : `${cartCount} item${cartCount === 1 ? "" : "s"}`}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              {cart.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Tap a product to add it to the sale.
                </p>
              )}

              {cart.map((line) => {
                const product = PRODUCT_BY_ID[line.productId]
                return (
                  <div key={line.productId} className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {money(product.priceCents * line.qty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-7"
                        aria-label={`Decrease ${product.name}`}
                        onClick={() => changeQty(line.productId, -1)}
                      >
                        <Minus className="size-3" />
                      </Button>
                      <span className="w-6 text-center text-sm">{line.qty}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-7"
                        aria-label={`Increase ${product.name}`}
                        onClick={() => changeQty(line.productId, 1)}
                      >
                        <Plus className="size-3" />
                      </Button>
                    </div>
                  </div>
                )
              })}

              {cart.length > 0 && (
                <>
                  <Separator />
                  <div className="flex items-center justify-between font-semibold">
                    <span>Total</span>
                    <span>{money(cartTotal)}</span>
                  </div>
                </>
              )}
            </CardContent>

            <CardFooter className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Clear sale"
                onClick={clearCart}
                disabled={cart.length === 0}
              >
                <Trash2 className="size-4" />
              </Button>
              <Button className="flex-1" onClick={checkout} disabled={cart.length === 0}>
                {online ? "Charge" : "Save sale offline"}
              </Button>
            </CardFooter>
          </Card>
        </aside>

        <section className="lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Sales on this register</h2>
            {pendingCount > 0 && (
              <Badge variant="secondary" className="gap-1">
                <Clock className="size-3" />
                {pendingCount} pending sync
              </Badge>
            )}
          </div>

          <Card>
            <CardContent className="divide-y p-0">
              {sales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
                >
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm">{sale.id}</span>
                    <span className="text-sm text-muted-foreground">{sale.time}</span>
                    <span className="text-sm text-muted-foreground">
                      {sale.lines.reduce((n, l) => n + l.qty, 0)} items
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-medium">{money(sale.totalCents)}</span>
                    {sale.status === "synced" ? (
                      <Badge variant="outline" className="gap-1">
                        <Check className="size-3" />
                        Synced
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1">
                        <Clock className="size-3" />
                        Pending sync
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
