import { useEffect, useMemo, useRef, useState } from "react"
import {
  CheckCircle2,
  CloudUpload,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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

type PendingSale = {
  id: string
  savedAt: string
  itemCount: number
  totalCents: number
}

const TAX_RATE = 0.08
const SYNC_DURATION_MS = 900

const PRODUCTS: Product[] = [
  { id: "p1", name: "Sourdough loaf", category: "Bakery", priceCents: 650 },
  { id: "p2", name: "Oat milk 1L", category: "Dairy", priceCents: 390 },
  { id: "p3", name: "Free-range eggs (12)", category: "Dairy", priceCents: 524 },
  { id: "p4", name: "Honeycrisp apples", category: "Produce", priceCents: 275 },
  { id: "p5", name: "Cold brew 500ml", category: "Drinks", priceCents: 450 },
  { id: "p6", name: "Dark roast beans 250g", category: "Pantry", priceCents: 1190 },
  { id: "p7", name: "Greek yogurt", category: "Dairy", priceCents: 515 },
  { id: "p8", name: "Dark chocolate bar", category: "Snacks", priceCents: 320 },
]

const INITIAL_SYNCED_COUNT = 27

function formatMoney(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export default function FernhillPosScreen() {
  const [online, setOnline] = useState(true)
  const [cart, setCart] = useState<CartLine[]>([])
  const [queue, setQueue] = useState<PendingSale[]>([])
  const [syncing, setSyncing] = useState(false)
  const [syncedCount, setSyncedCount] = useState(INITIAL_SYNCED_COUNT)
  const [lastReceipt, setLastReceipt] = useState<string | null>(null)

  const onlineRef = useRef(online)
  const prevOnlineRef = useRef(online)

  // Keep a ref in step with state so an in-flight sync can check the live connection.
  useEffect(() => {
    onlineRef.current = online
  }, [online])

  // Browser connectivity events.
  useEffect(() => {
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener("online", goOnline)
    window.addEventListener("offline", goOffline)
    return () => {
      window.removeEventListener("online", goOnline)
      window.removeEventListener("offline", goOffline)
    }
  }, [])

  // Announce connection changes (skips the initial mount).
  useEffect(() => {
    if (prevOnlineRef.current === online) return
    prevOnlineRef.current = online

    if (online) {
      toast.success("Connection restored", {
        description: "Syncing sales saved on this register.",
      })
    } else {
      toast.warning("Connection lost", {
        description: "Sales will be saved on this register until it returns.",
      })
    }
  }, [online])

  // Drain the offline queue one sale at a time while online.
  useEffect(() => {
    if (!online || syncing || queue.length === 0) return

    const next = queue[0]
    setSyncing(true)

    window.setTimeout(() => {
      if (!onlineRef.current) {
        // Connection dropped mid-request: keep the sale queued for the next attempt.
        setSyncing(false)
        return
      }
      setQueue((q) => q.filter((s) => s.id !== next.id))
      setSyncedCount((n) => n + 1)
      setSyncing(false)
    }, SYNC_DURATION_MS)
  }, [online, syncing, queue])

  const lines = useMemo(
    () =>
      cart
        .map((line) => {
          const product = PRODUCTS.find((p) => p.id === line.productId)
          return product ? { ...line, product } : null
        })
        .filter((l): l is CartLine & { product: Product } => l !== null),
    [cart],
  )

  const summary = useMemo(() => {
    const subtotalCents = lines.reduce(
      (sum, l) => sum + l.product.priceCents * l.qty,
      0,
    )
    const taxCents = Math.round(subtotalCents * TAX_RATE)
    const itemCount = lines.reduce((sum, l) => sum + l.qty, 0)
    return {
      subtotalCents,
      taxCents,
      totalCents: subtotalCents + taxCents,
      itemCount,
    }
  }, [lines])

  const pendingTotalCents = queue.reduce((sum, s) => sum + s.totalCents, 0)

  function addToCart(productId: string) {
    setCart((c) => {
      const existing = c.find((l) => l.productId === productId)
      if (existing) {
        return c.map((l) =>
          l.productId === productId ? { ...l, qty: l.qty + 1 } : l,
        )
      }
      return [...c, { productId, qty: 1 }]
    })
  }

  function changeQty(productId: string, delta: number) {
    setCart((c) =>
      c
        .map((l) =>
          l.productId === productId ? { ...l, qty: l.qty + delta } : l,
        )
        .filter((l) => l.qty > 0),
    )
  }

  function removeLine(productId: string) {
    setCart((c) => c.filter((l) => l.productId !== productId))
  }

  function completeSale() {
    if (lines.length === 0) return

    const id = `S-${Date.now().toString(36).toUpperCase()}`
    const { itemCount, totalCents } = summary

    if (online) {
      setSyncedCount((n) => n + 1)
      setLastReceipt(`${id} · ${formatMoney(totalCents)} · charged online`)
      toast.success(`Sale ${id} charged`, {
        description: formatMoney(totalCents),
      })
    } else {
      const savedAt = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
      setQueue((q) => [...q, { id, savedAt, itemCount, totalCents }])
      setLastReceipt(`${id} · ${formatMoney(totalCents)} · saved offline`)
      toast(`Sale ${id} saved offline`, {
        description: "It will sync automatically when the connection returns.",
      })
    }

    setCart([])
  }

  function toggleConnection() {
    setOnline((v) => !v)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">Register 2 · Front counter</p>
        </div>

        <div className="flex items-center gap-3">
          {online ? (
            <Badge variant="secondary" className="gap-1.5">
              <Wifi className="size-3.5" />
              Online
            </Badge>
          ) : (
            <Badge variant="destructive" className="gap-1.5">
              <WifiOff className="size-3.5" />
              Offline
            </Badge>
          )}
          <Button variant="outline" size="sm" onClick={toggleConnection}>
            {online ? "Simulate outage" : "Restore connection"}
          </Button>
        </div>
      </header>

      <main className="space-y-6 p-6">
        {!online && (
          <Alert variant="destructive">
            <WifiOff />
            <AlertTitle>You are working offline</AlertTitle>
            <AlertDescription>
              Sales are saved on this register and will sync automatically when
              the connection returns. Card payments are held until then.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Products</CardTitle>
                <CardDescription>Tap an item to add it to the sale.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                {PRODUCTS.map((product) => {
                  const inCart =
                    lines.find((l) => l.productId === product.id)?.qty ?? 0
                  return (
                    <Button
                      key={product.id}
                      variant="outline"
                      className="h-auto flex-col items-start gap-1 p-3 text-left whitespace-normal"
                      onClick={() => addToCart(product.id)}
                    >
                      <span className="text-xs text-muted-foreground">
                        {product.category}
                      </span>
                      <span className="font-medium">{product.name}</span>
                      <span className="flex w-full items-center justify-between">
                        <span>{formatMoney(product.priceCents)}</span>
                        {inCart > 0 && <Badge>{inCart}</Badge>}
                      </span>
                    </Button>
                  )
                })}
              </CardContent>
            </Card>
          </section>

          <aside className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="size-4" />
                  Current sale
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {lines.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No items yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {lines.map((line) => (
                      <li key={line.productId} className="flex items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {line.product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatMoney(line.product.priceCents * line.qty)}
                          </p>
                        </div>
                        <Button
                          size="icon"
                          variant="outline"
                          className="size-7"
                          onClick={() => changeQty(line.productId, -1)}
                          aria-label={`Decrease ${line.product.name}`}
                        >
                          <Minus className="size-3.5" />
                        </Button>
                        <span className="w-6 text-center text-sm">{line.qty}</span>
                        <Button
                          size="icon"
                          variant="outline"
                          className="size-7"
                          onClick={() => changeQty(line.productId, 1)}
                          aria-label={`Increase ${line.product.name}`}
                        >
                          <Plus className="size-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          onClick={() => removeLine(line.productId)}
                          aria-label={`Remove ${line.product.name}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}

                <Separator />

                <dl className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd>{formatMoney(summary.subtotalCents)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Tax (8%)</dt>
                    <dd>{formatMoney(summary.taxCents)}</dd>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-semibold">
                    <dt>Total</dt>
                    <dd>{formatMoney(summary.totalCents)}</dd>
                  </div>
                </dl>

                <Button
                  className="w-full"
                  size="lg"
                  disabled={lines.length === 0}
                  onClick={completeSale}
                >
                  {online ? (
                    <>Charge {formatMoney(summary.totalCents)}</>
                  ) : (
                    <>
                      <CloudUpload />
                      Save offline · {formatMoney(summary.totalCents)}
                    </>
                  )}
                </Button>

                {lastReceipt && (
                  <p className="text-xs text-muted-foreground">
                    Last sale: {lastReceipt}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Sync status</span>
                  <Badge variant={queue.length > 0 ? "outline" : "secondary"}>
                    {queue.length} waiting
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {syncedCount} sales synced to the back office today.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {queue.length === 0 ? (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="size-4" />
                    Everything is synced.
                  </p>
                ) : (
                  <>
                    <ul className="space-y-2">
                      {queue.map((sale, index) => {
                        const isActive = index === 0 && syncing
                        return (
                          <li
                            key={sale.id}
                            className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                          >
                            <div>
                              <p className="font-medium">{sale.id}</p>
                              <p className="text-xs text-muted-foreground">
                                {sale.itemCount} items · saved {sale.savedAt}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span>{formatMoney(sale.totalCents)}</span>
                              {isActive ? (
                                <Loader2 className="size-4 animate-spin text-muted-foreground" />
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  {online ? "Queued" : "Held"}
                                </span>
                              )}
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                    <p className="text-xs text-muted-foreground">
                      Held total: {formatMoney(pendingTotalCents)}. These sales
                      stay on this register until they are accepted by the server.
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  )
}
