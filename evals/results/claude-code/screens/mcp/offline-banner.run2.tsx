import { useEffect, useState } from "react"
import { CircleCheck, Clock, RefreshCw, Wifi, WifiOff } from "lucide-react"
import { toast } from "sonner"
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
import { Toaster } from "@/components/ui/sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Product = {
  id: string
  name: string
  price: number
}

type Sale = {
  id: string
  time: string
  items: number
  total: number
}

const STORE_NAME = "Fernhill Market"
const REGISTER_LABEL = "Register 2 · Cashier 04"
const SYNC_DELAY_MS = 2000

const PRODUCTS: Product[] = [
  { id: "p-apples", name: "Gala apples, 1 kg", price: 4.5 },
  { id: "p-bread", name: "Sourdough loaf", price: 6.25 },
  { id: "p-milk", name: "Whole milk, 2 L", price: 3.4 },
  { id: "p-coffee", name: "Ground coffee, 250 g", price: 8.9 },
  { id: "p-eggs", name: "Free-range eggs, 12", price: 5.1 },
  { id: "p-tea", name: "Green tea, 20 bags", price: 3.75 },
]

const SALES_SYNCED_BEFORE_DROP: Sale[] = [
  { id: "S-1041", time: "09:12", items: 3, total: 14.15 },
  { id: "S-1042", time: "09:40", items: 1, total: 6.25 },
  { id: "S-1043", time: "10:05", items: 4, total: 21.7 },
]

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const cents = (value: number) => Math.round(value * 100) / 100

const nowLabel = () =>
  new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })

export default function Screen() {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine
  )
  const [syncing, setSyncing] = useState(false)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [synced, setSynced] = useState<Sale[]>(SALES_SYNCED_BEFORE_DROP)
  const [queue, setQueue] = useState<Sale[]>([])

  // Follow the browser's connection state.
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

  // When the connection is back and sales are waiting, send them.
  useEffect(() => {
    if (!online || queue.length === 0) return

    setSyncing(true)
    const count = queue.length
    const timer = window.setTimeout(() => {
      setSynced((previous) => [...previous, ...queue])
      setQueue([])
      setSyncing(false)
      toast.success(
        `${count} offline ${count === 1 ? "sale" : "sales"} synced`
      )
    }, SYNC_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [online, queue])

  const cartLines = PRODUCTS.filter((product) => (cart[product.id] ?? 0) > 0)
  const cartCount = cartLines.reduce(
    (sum, product) => sum + (cart[product.id] ?? 0),
    0
  )
  const cartTotal = cents(
    cartLines.reduce(
      (sum, product) => sum + product.price * (cart[product.id] ?? 0),
      0
    )
  )

  const addProduct = (id: string) =>
    setCart((previous) => ({ ...previous, [id]: (previous[id] ?? 0) + 1 }))

  const clearSale = () => setCart({})

  const charge = () => {
    if (cartCount === 0) return

    const sale: Sale = {
      id: `S-${Date.now().toString().slice(-6)}`,
      time: nowLabel(),
      items: cartCount,
      total: cartTotal,
    }

    if (online) {
      setSynced((previous) => [...previous, sale])
      toast.success(`Sale recorded: ${money.format(sale.total)}`)
    } else {
      setQueue((previous) => [...previous, sale])
      toast.success(
        "Sale saved on this register. It will sync when you're back online."
      )
    }
    setCart({})
  }

  const toggleConnection = () => setOnline((current) => !current)

  const queuedTotal = cents(queue.reduce((sum, sale) => sum + sale.total, 0))
  const salesToday = [
    ...synced.map((sale) => ({ sale, waiting: false })),
    ...queue.map((sale) => ({ sale, waiting: true })),
  ]

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <Toaster position="bottom-right" />

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{STORE_NAME}</h1>
          <p className="text-sm text-muted-foreground">{REGISTER_LABEL}</p>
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

      {!online && (
        <Alert variant="warning">
          <WifiOff />
          <AlertTitle>You're offline. Keep selling.</AlertTitle>
          <AlertDescription>
            Sales are saved on this register and sync automatically when the
            connection returns.{" "}
            {queue.length === 0
              ? "No sales are waiting to sync."
              : `${queue.length} ${queue.length === 1 ? "sale" : "sales"} (${money.format(queuedTotal)}) waiting to sync.`}
          </AlertDescription>
        </Alert>
      )}

      {online && syncing && queue.length > 0 && (
        <Alert variant="info">
          <RefreshCw className="animate-spin" />
          <AlertTitle>Syncing {queue.length} offline{" "}
            {queue.length === 1 ? "sale" : "sales"}</AlertTitle>
          <AlertDescription>
            Keep the register open until the sync finishes.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle>Products</CardTitle>
            <CardDescription>Tap a product to add it to the sale.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {PRODUCTS.map((product) => (
              <Button
                key={product.id}
                variant="outline"
                size="lg"
                className="justify-between"
                onClick={() => addProduct(product.id)}
              >
                <span className="truncate">{product.name}</span>
                <span className="tabular-nums">
                  {money.format(product.price)}
                </span>
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Current sale</CardTitle>
            <CardDescription>
              {cartCount === 0
                ? "No items yet."
                : `${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {cartLines.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Add an item to start a sale.
              </p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {cartLines.map((product) => (
                  <li key={product.id} className="flex justify-between gap-2">
                    <span>
                      {product.name} × {cart[product.id]}
                    </span>
                    <span className="tabular-nums">
                      {money.format(cents(product.price * cart[product.id]))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex justify-between border-t pt-3 font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{money.format(cartTotal)}</span>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button
              size="lg"
              className="w-full"
              disabled={cartCount === 0}
              onClick={charge}
            >
              {online ? "Charge" : "Save sale offline"}{" "}
              {money.format(cartTotal)}
            </Button>
            {cartCount > 0 && (
              <Button variant="ghost" className="w-full" onClick={clearSale}>
                Clear sale
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales today</CardTitle>
          <CardDescription>
            {synced.length} synced · {queue.length} waiting to sync
          </CardDescription>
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
              {salesToday.map(({ sale, waiting }) => (
                <TableRow key={sale.id}>
                  <TableCell className="font-medium">{sale.id}</TableCell>
                  <TableCell>{sale.time}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {sale.items}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {money.format(sale.total)}
                  </TableCell>
                  <TableCell>
                    {waiting ? (
                      <Badge variant="warning">
                        <Clock />
                        Waiting to sync
                      </Badge>
                    ) : (
                      <Badge variant="success">
                        <CircleCheck />
                        Synced
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
