import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import {
  CircleAlert,
  CircleCheck,
  Clock,
  Minus,
  Plus,
  Receipt,
  RefreshCw,
  ShoppingCart,
  Wifi,
  WifiOff,
  type LucideIcon,
} from "lucide-react"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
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

type Product = {
  id: string
  name: string
  price: number // cents
}

type SaleStatus = "saved" | "syncing" | "synced" | "review"

type Sale = {
  id: string
  time: string
  items: number
  total: number // cents
  status: SaleStatus
}

const STORE_NAME = "Fernhill Market"
const REGISTER_NAME = "Register 2"
const CASHIER_NAME = "Maya Chen"

// Demo rule: sales above this amount are declined when they sync,
// so the review path can be seen. A real backend decides this.
const DECLINE_ON_SYNC_OVER = 2000

const SYNC_STEP_MS = 900

const PRODUCTS: Product[] = [
  { id: "p1", name: "Sourdough loaf", price: 595 },
  { id: "p2", name: "Oat milk, 1 L", price: 349 },
  { id: "p3", name: "Free-range eggs, 12", price: 472 },
  { id: "p4", name: "Honeycrisp apples, 1 lb", price: 299 },
  { id: "p5", name: "Dark roast coffee, 12 oz", price: 1250 },
  { id: "p6", name: "Greek yogurt, 32 oz", price: 525 },
]

const SEED_SALES: Sale[] = [
  { id: "S-1041", time: "09:12", items: 3, total: 1468, status: "synced" },
  { id: "S-1042", time: "09:40", items: 1, total: 595, status: "synced" },
  { id: "S-1043", time: "10:05", items: 4, total: 2204, status: "synced" },
  { id: "S-1044", time: "10:18", items: 2, total: 824, status: "synced" },
]

const STATUS_CONFIG: Record<
  SaleStatus,
  {
    label: string
    variant: "info" | "success" | "destructive"
    icon: LucideIcon
    spin?: boolean
  }
> = {
  saved: { label: "Saved on register", variant: "info", icon: Clock },
  syncing: { label: "Syncing", variant: "info", icon: RefreshCw, spin: true },
  synced: { label: "Synced", variant: "success", icon: CircleCheck },
  review: { label: "Needs review", variant: "destructive", icon: CircleAlert },
}

const formatMoney = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  )

const currentTime = () =>
  new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })

const isDeclinedOnSync = (sale: Sale) => sale.total > DECLINE_ON_SYNC_OVER

export default function PosOfflineScreen() {
  const [online, setOnline] = useState(true)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [sales, setSales] = useState<Sale[]>(SEED_SALES)
  const [syncing, setSyncing] = useState(false)
  const nextSaleNumber = useRef(1045)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const pendingTimers = timers.current
    return () => pendingTimers.forEach((id) => window.clearTimeout(id))
  }, [])

  const cartLines = useMemo(
    () =>
      PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => ({
        product: p,
        qty: cart[p.id],
      })),
    [cart],
  )
  const cartCount = cartLines.reduce((sum, line) => sum + line.qty, 0)
  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.qty * line.product.price,
    0,
  )
  const pendingCount = sales.filter((s) => s.status === "saved").length
  const reviewCount = sales.filter((s) => s.status === "review").length

  function changeQty(productId: string, delta: number) {
    setCart((current) => {
      const next = (current[productId] ?? 0) + delta
      const copy = { ...current }
      if (next <= 0) delete copy[productId]
      else copy[productId] = next
      return copy
    })
  }

  function completeSale() {
    if (cartCount === 0) return
    const id = `S-${nextSaleNumber.current++}`
    const sale: Sale = {
      id,
      time: currentTime(),
      items: cartCount,
      total: cartTotal,
      status: online ? "synced" : "saved",
    }
    setSales((list) => [sale, ...list])
    setCart({})

    if (online) {
      toast.success(`Sale ${id} recorded`)
    } else {
      toast.success(
        `Sale ${id} saved on this register. It syncs when you are back online.`,
      )
    }
  }

  function runSync(queue: Sale[]) {
    const ids = queue.filter((s) => s.status === "saved").map((s) => s.id)
    if (ids.length === 0 || syncing) return

    setSyncing(true)
    setSales((list) =>
      list.map((s) => (ids.includes(s.id) ? { ...s, status: "syncing" } : s)),
    )

    ids.forEach((id, index) => {
      const sale = queue.find((s) => s.id === id)
      const declined = sale ? isDeclinedOnSync(sale) : false
      timers.current.push(
        window.setTimeout(() => {
          setSales((list) =>
            list.map((s) =>
              s.id === id
                ? { ...s, status: declined ? "review" : "synced" }
                : s,
            ),
          )
        }, SYNC_STEP_MS * (index + 1)),
      )
    })

    const flagged = queue.filter(
      (s) => ids.includes(s.id) && isDeclinedOnSync(s),
    ).length
    const synced = ids.length - flagged

    timers.current.push(
      window.setTimeout(() => {
        setSyncing(false)
        if (flagged > 0) {
          toast.error(
            `${synced} sale(s) synced. ${flagged} need review.`,
          )
        } else {
          toast.success(`${synced} sale(s) synced to Fernhill`)
        }
      }, SYNC_STEP_MS * (ids.length + 1)),
    )
  }

  function toggleConnection() {
    const next = !online
    setOnline(next)
    if (next) {
      toast("Back online. Syncing saved sales.")
      runSync(sales)
    } else {
      toast("Connection lost. Sales will be saved on this register.")
    }
  }

  const syncDescription = online
    ? pendingCount > 0
      ? `${pendingCount} sale(s) waiting to sync.`
      : "Every sale on this register is synced."
    : "Sync is paused until the connection returns."

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <Toaster position="bottom-right" />

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{STORE_NAME}</h1>
          <p className="text-sm text-muted-foreground">
            {REGISTER_NAME} · Cashier {CASHIER_NAME}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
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
          <AlertTitle>Offline. You can keep selling.</AlertTitle>
          <AlertDescription>
            Sales are saved on this register and sync to Fernhill when the
            connection returns. Nothing is lost.
            {pendingCount > 0 &&
              ` ${pendingCount} sale(s) are waiting to sync.`}
          </AlertDescription>
        </Alert>
      )}

      {reviewCount > 0 && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>
            {reviewCount} sale(s) need review
          </AlertTitle>
          <AlertDescription>
            The card was declined after the sale was made. Contact the customer
            or take a new payment at the register.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Products</CardTitle>
              <CardDescription>
                Tap a product to add it to the current sale.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {PRODUCTS.map((product) => (
                  <Button
                    key={product.id}
                    variant="outline"
                    className="h-auto flex-col items-start gap-1 whitespace-normal p-3 text-left"
                    onClick={() => changeQty(product.id, 1)}
                  >
                    <span className="font-medium">{product.name}</span>
                    <span className="text-muted-foreground">
                      {formatMoney(product.price)}
                    </span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Current sale</CardTitle>
              <CardDescription>
                {cartCount === 0
                  ? "No items yet."
                  : `${cartCount} item(s) in this sale.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {cartLines.length === 0 ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ShoppingCart />
                  Add products to start a sale.
                </p>
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {cartLines.map(({ product, qty }) => (
                    <li
                      key={product.id}
                      className="flex items-center justify-between gap-4 py-2"
                    >
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatMoney(product.price)} each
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
                        <span className="w-6 text-center tabular-nums">
                          {qty}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Add one ${product.name}`}
                          onClick={() => changeQty(product.id, 1)}
                        >
                          <Plus />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-3 border-t border-border pt-6">
              <div className="flex w-full items-center justify-between text-lg font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(cartTotal)}</span>
              </div>
              <Button
                size="lg"
                className="w-full"
                onClick={completeSale}
                disabled={cartCount === 0}
              >
                <Receipt />
                {online ? "Take payment" : "Save sale on this register"}
              </Button>
              {!online && (
                <p className="text-sm text-muted-foreground">
                  The card is checked when the sale syncs. Cash sales are final
                  at the register.
                </p>
              )}
            </CardFooter>
          </Card>
        </div>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>Sales on this register</CardTitle>
            <CardDescription>{syncDescription}</CardDescription>
            <CardAction>
              <Button
                variant="outline"
                size="sm"
                onClick={() => runSync(sales)}
                disabled={!online || pendingCount === 0 || syncing}
              >
                <RefreshCw className={syncing ? "animate-spin" : undefined} />
                {syncing ? "Syncing" : "Sync now"}
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sale</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.map((sale) => {
                  const config = STATUS_CONFIG[sale.status]
                  const Icon = config.icon
                  return (
                    <TableRow key={sale.id}>
                      <TableCell>
                        <p className="font-medium">{sale.id}</p>
                        <p className="text-sm text-muted-foreground">
                          {sale.time} · {sale.items} item(s)
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge variant={config.variant}>
                          <Icon className={config.spin ? "animate-spin" : undefined} />
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatMoney(sale.total)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
