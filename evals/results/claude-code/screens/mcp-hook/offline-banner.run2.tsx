import { useEffect, useState } from "react"
import { CircleCheck, Clock, CloudUpload, Receipt, TriangleAlert, Wifi, WifiOff } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type Sale = {
  id: string
  time: string
  total: number
  status: "pending" | "synced"
}

type CartItem = {
  name: string
  quantity: number
  unitPrice: number
}

const STORE_NAME = "Fernhill Market"
const REGISTER_NAME = "Register 2"
const SYNC_DELAY_MS = 1500

// Example data: not measured store figures.
const CART_ITEMS: CartItem[] = [
  { name: "Sourdough loaf", quantity: 1, unitPrice: 6.5 },
  { name: "Oat milk 1 L", quantity: 2, unitPrice: 3.2 },
  { name: "Dark chocolate 70%", quantity: 1, unitPrice: 4.75 },
]

const INITIAL_SALES: Sale[] = [
  { id: "S-1041", time: "09:12", total: 14.4, status: "synced" },
  { id: "S-1042", time: "09:20", total: 22.1, status: "synced" },
]

const INITIAL_SALE_NUMBER = 1043

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)

const currentTime = () =>
  new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })

const pluralSales = (count: number) => (count === 1 ? "sale" : "sales")

export default function Screen() {
  const [online, setOnline] = useState(true)
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES)
  const [nextSaleNumber, setNextSaleNumber] = useState(INITIAL_SALE_NUMBER)

  const pendingCount = sales.filter((sale) => sale.status === "pending").length
  // Sync runs only while online and there is something waiting to upload.
  const syncing = online && pendingCount > 0

  const cartTotal = CART_ITEMS.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  // Simulated upload: when the connection is back, the queued sales are sent.
  // Changing the connection or the queue restarts the timer.
  useEffect(() => {
    if (!online || pendingCount === 0) return

    const timer = window.setTimeout(() => {
      setSales((current) =>
        current.map((sale) => (sale.status === "pending" ? { ...sale, status: "synced" } : sale)),
      )
      toast.success(`${pendingCount} ${pluralSales(pendingCount)} synced`)
    }, SYNC_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [online, pendingCount])

  // Taking payment never waits for the network: the sale is saved on this register first.
  const handleCharge = () => {
    const sale: Sale = {
      id: `S-${nextSaleNumber}`,
      time: currentTime(),
      total: cartTotal,
      status: "pending",
    }
    setSales((current) => [sale, ...current])
    setNextSaleNumber((number) => number + 1)

    if (online) {
      toast(`Sale ${sale.id} recorded`)
    } else {
      toast(`Sale ${sale.id} saved on this register`, {
        description: "It will sync when the connection returns.",
      })
    }
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">{STORE_NAME}</h1>
          <p className="text-sm text-muted-foreground">{REGISTER_NAME}</p>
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
          <Button variant="outline" onClick={() => setOnline((value) => !value)}>
            {online ? <WifiOff /> : <Wifi />}
            {online ? "Simulate connection drop" : "Restore connection"}
          </Button>
        </div>
      </header>

      {!online && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>Connection lost. Sales still work.</AlertTitle>
          <AlertDescription>
            Each sale is saved on this register and syncs when the connection returns.
            {pendingCount > 0 && ` ${pendingCount} ${pluralSales(pendingCount)} waiting to sync.`}
          </AlertDescription>
        </Alert>
      )}

      {syncing && (
        <Alert variant="info">
          <CloudUpload />
          <AlertTitle>
            Syncing {pendingCount} {pluralSales(pendingCount)}
          </AlertTitle>
          <AlertDescription>Keep this register open until the sync finishes.</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Current sale</CardTitle>
            <CardDescription>Add items and take payment.</CardDescription>
            <CardAction>
              <Badge variant="warning">
                <TriangleAlert />
                Example data
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {CART_ITEMS.map((item) => (
                  <TableRow key={item.name}>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell className="text-right">
                      {formatMoney(item.quantity * item.unitPrice)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="flex items-center justify-between gap-4">
            <p className="text-lg font-semibold text-foreground">
              Total {formatMoney(cartTotal)}
            </p>
            <Button size="lg" onClick={handleCharge}>
              <Receipt />
              Charge {formatMoney(cartTotal)}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales on this register</CardTitle>
            <CardDescription>
              {pendingCount === 0
                ? "All sales are synced."
                : `${pendingCount} ${pluralSales(pendingCount)} waiting to sync.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sale</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      No sales on this register yet.
                    </TableCell>
                  </TableRow>
                )}
                {sales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>{sale.id}</TableCell>
                    <TableCell>{sale.time}</TableCell>
                    <TableCell className="text-right">{formatMoney(sale.total)}</TableCell>
                    <TableCell>
                      {sale.status === "pending" ? (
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
      </div>

      <Toaster position="bottom-right" />
    </main>
  )
}
