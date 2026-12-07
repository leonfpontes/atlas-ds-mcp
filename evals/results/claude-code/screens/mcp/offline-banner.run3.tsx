import { useEffect, useRef, useState } from "react"
import { CircleCheck, Clock, Wifi, WifiOff } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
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
  qty: number
  price: number
}

const STORE_NAME = "Fernhill Market"
const REGISTER_NAME = "Register 2"
const CASHIER_NAME = "Dana Whitfield"

const CART_ITEMS: CartItem[] = [
  { id: "SKU-2201", name: "Sourdough loaf", qty: 2, price: 6.5 },
  { id: "SKU-3188", name: "Oat milk, 1 L", qty: 1, price: 3.9 },
  { id: "SKU-4023", name: "Bananas, bunch", qty: 1, price: 2.4 },
]

const INITIAL_SALES: Sale[] = [
  { id: "S-1038", time: "09:14", items: 4, total: 18.4, status: "synced" },
  { id: "S-1039", time: "09:31", items: 1, total: 4.25, status: "synced" },
  { id: "S-1040", time: "09:52", items: 2, total: 11.7, status: "pending" },
]

const FIRST_NEW_SALE_NUMBER = 1041

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const cartTotal = CART_ITEMS.reduce((sum, item) => sum + item.qty * item.price, 0)
const cartCount = CART_ITEMS.reduce((sum, item) => sum + item.qty, 0)

function currentTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function SaleStatusBadge({ status }: { status: SaleStatus }) {
  if (status === "pending") {
    return (
      <Badge variant="warning">
        <Clock />
        Waiting to sync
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

export default function PointOfSaleScreen() {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine
  )
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES)
  const [nextSaleNumber, setNextSaleNumber] = useState<number>(FIRST_NEW_SALE_NUMBER)
  const previousOnline = useRef<boolean>(online)

  const pendingCount = sales.filter((sale) => sale.status === "pending").length

  // Listen to the browser's connection events. The screen keeps working either way.
  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  // When the connection changes, announce it and sync waiting sales on reconnect.
  useEffect(() => {
    if (previousOnline.current === online) return
    previousOnline.current = online

    if (!online) {
      toast.warning("Connection lost. Sales will be saved on this register.")
      return
    }

    if (pendingCount > 0) {
      setSales((previous) =>
        previous.map((sale) => (sale.status === "pending" ? { ...sale, status: "synced" } : sale))
      )
      toast.success(`${pendingCount} ${pendingCount === 1 ? "sale" : "sales"} synced`)
    } else {
      toast.success("Back online")
    }
  }, [online, pendingCount])

  function completeSale() {
    const sale: Sale = {
      id: `S-${nextSaleNumber}`,
      time: currentTime(),
      items: cartCount,
      total: cartTotal,
      status: online ? "synced" : "pending",
    }
    setSales((previous) => [sale, ...previous])
    setNextSaleNumber((number) => number + 1)

    if (online) {
      toast.success(`Sale ${sale.id} complete`)
    } else {
      toast.success(`Sale ${sale.id} saved offline`)
    }
  }

  // Demo control: fires the same browser events a real connection drop would.
  function toggleConnectionForDemo() {
    window.dispatchEvent(new Event(online ? "offline" : "online"))
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">{STORE_NAME}</h1>
            <Badge variant="warning">Example data</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {REGISTER_NAME} · Cashier {CASHIER_NAME}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          <Button variant="outline" onClick={toggleConnectionForDemo}>
            {online ? <WifiOff /> : <Wifi />}
            {online ? "Simulate connection drop" : "Simulate reconnect"}
          </Button>
        </div>
      </header>

      {!online && (
        <Alert variant="warning">
          <WifiOff />
          <AlertTitle>You're offline. You can keep selling.</AlertTitle>
          <AlertDescription>
            Completed sales are saved on this register and sync automatically when the connection
            returns. {pendingCount} {pendingCount === 1 ? "sale is" : "sales are"} waiting to sync.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Current sale</CardTitle>
            <CardDescription>
              {cartCount} {cartCount === 1 ? "item" : "items"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {CART_ITEMS.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.qty}</TableCell>
                    <TableCell className="text-right">{money.format(item.qty * item.price)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-lg font-semibold text-foreground">Total {money.format(cartTotal)}</p>
            <Button size="lg" onClick={completeSale}>
              Complete sale
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales on this register</CardTitle>
            <CardDescription>
              {pendingCount > 0 ? `${pendingCount} waiting to sync` : "All sales are synced"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sale</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>{sale.id}</TableCell>
                    <TableCell>{sale.time}</TableCell>
                    <TableCell>
                      <SaleStatusBadge status={sale.status} />
                    </TableCell>
                    <TableCell className="text-right">{money.format(sale.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Toaster />
    </main>
  )
}
