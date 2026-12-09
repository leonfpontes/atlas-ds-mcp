import { useEffect, useState } from "react"
import { CircleCheck, Clock, CloudUpload, RefreshCw, ShoppingCart, Wifi, WifiOff } from "lucide-react"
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

type SaleStatus = "synced" | "pending"

type Sale = {
  id: string
  time: string
  items: number
  total: number
  status: SaleStatus
}

type CartItem = {
  id: string
  name: string
  unitPrice: number
  qty: number
}

const STORE_NAME = "Fernhill Market"
const REGISTER_LABEL = "Register 2 · Cashier 04"
const SYNC_DELAY_MS = 1500

const CART_ITEMS: CartItem[] = [
  { id: "sku-1001", name: "Sourdough loaf", unitPrice: 6.5, qty: 2 },
  { id: "sku-2044", name: "Oat milk, 1 L", unitPrice: 2.99, qty: 1 },
  { id: "sku-3310", name: "Free-range eggs, 12", unitPrice: 4.75, qty: 1 },
]

const INITIAL_SALES: Sale[] = [
  { id: "S-1041", time: "13:58", items: 3, total: 18.2, status: "synced" },
  { id: "S-1042", time: "14:06", items: 1, total: 4.5, status: "pending" },
  { id: "S-1043", time: "14:19", items: 5, total: 36.4, status: "pending" },
]

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
}

export default function OfflineBannerScreen() {
  const [online, setOnline] = useState(true)
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES)
  const [syncing, setSyncing] = useState(false)
  const [nextSaleNumber, setNextSaleNumber] = useState(1044)

  const cartCount = CART_ITEMS.reduce((sum, item) => sum + item.qty, 0)
  const cartTotal = CART_ITEMS.reduce((sum, item) => sum + item.unitPrice * item.qty, 0)
  const pendingCount = sales.filter((sale) => sale.status === "pending").length

  // Follow the browser's connection state, and keep it in sync when it changes.
  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)

    setOnline(navigator.onLine)
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  // When the register is online and has sales waiting, upload them in the background.
  useEffect(() => {
    if (!online || pendingCount === 0) return

    setSyncing(true)
    const timer = window.setTimeout(() => {
      setSales((prev) =>
        prev.map((sale) => (sale.status === "pending" ? { ...sale, status: "synced" } : sale)),
      )
      setSyncing(false)
      toast.success(
        `${pendingCount} ${pendingCount === 1 ? "sale" : "sales"} synced to Fernhill Market`,
      )
    }, SYNC_DELAY_MS)

    return () => {
      window.clearTimeout(timer)
      setSyncing(false)
    }
  }, [online, pendingCount])

  function handleCharge() {
    const id = `S-${nextSaleNumber}`
    const sale: Sale = {
      id,
      time: formatTime(new Date()),
      items: cartCount,
      total: cartTotal,
      status: online ? "synced" : "pending",
    }

    setNextSaleNumber((n) => n + 1)
    setSales((prev) => [sale, ...prev])

    if (online) {
      toast.success(`Sale ${id} recorded`)
    } else {
      toast.success(`Sale ${id} saved on this register. It will sync when you're back online.`)
    }
  }

  const syncMessage = syncing
    ? `Syncing ${pendingCount} ${pendingCount === 1 ? "sale" : "sales"}…`
    : pendingCount > 0
      ? online
        ? `${pendingCount} ${pendingCount === 1 ? "sale" : "sales"} waiting to sync.`
        : `${pendingCount} ${pendingCount === 1 ? "sale is" : "sales are"} saved on this register and will sync when the connection returns.`
      : "All sales are synced."

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <Toaster position="top-center" />

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{STORE_NAME}</h1>
          <p className="text-sm text-muted-foreground">{REGISTER_LABEL}</p>
        </div>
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
      </header>

      {!online && (
        <Alert variant="warning">
          <WifiOff />
          <AlertTitle>You're offline. Keep selling.</AlertTitle>
          <AlertDescription>
            Sales are saved on this register and sync automatically when the connection returns.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="size-5" aria-hidden="true" />
              Current sale
            </CardTitle>
            <CardDescription>
              {cartCount} {cartCount === 1 ? "item" : "items"}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            <ul className="flex flex-col gap-2">
              {CART_ITEMS.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 text-sm">
                  <span>
                    {item.name}
                    <span className="text-muted-foreground"> × {item.qty}</span>
                  </span>
                  <span className="tabular-nums">{money.format(item.unitPrice * item.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-border pt-3 font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{money.format(cartTotal)}</span>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col items-stretch gap-2">
            <Button size="lg" onClick={handleCharge}>
              Charge {money.format(cartTotal)} and save sale
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {online
                ? "The sale is sent to Fernhill Market now."
                : "Works offline. The sale syncs when you're back online."}
            </p>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales on this register</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <CloudUpload className="size-4" aria-hidden="true" />
              {syncMessage}
            </CardDescription>
            {pendingCount > 0 && (
              <CardAction>
                <Badge variant="warning">
                  <Clock />
                  {pendingCount} waiting
                </Badge>
              </CardAction>
            )}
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
                {sales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">{sale.id}</TableCell>
                    <TableCell>{sale.time}</TableCell>
                    <TableCell className="text-right tabular-nums">{sale.items}</TableCell>
                    <TableCell className="text-right tabular-nums">{money.format(sale.total)}</TableCell>
                    <TableCell>
                      {sale.status === "synced" ? (
                        <Badge variant="success">
                          <CircleCheck />
                          Synced
                        </Badge>
                      ) : syncing ? (
                        <Badge variant="info">
                          <RefreshCw className="animate-spin" />
                          Syncing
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
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
        <p className="text-sm text-muted-foreground">
          Demo: simulate the register losing and regaining its connection.
        </p>
        <Button variant="outline" onClick={() => setOnline((value) => !value)}>
          {online ? <WifiOff /> : <Wifi />}
          {online ? "Simulate connection drop" : "Simulate reconnect"}
        </Button>
      </div>
    </div>
  )
}
