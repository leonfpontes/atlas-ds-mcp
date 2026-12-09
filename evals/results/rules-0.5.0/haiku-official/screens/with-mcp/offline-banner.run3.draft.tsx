import { useEffect, useState } from "react"
import {
  CircleCheck,
  CircleX,
  Clock,
  CloudUpload,
  Minus,
  Plus,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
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
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type SyncStatus = "pending" | "synced" | "failed"

type Product = {
  id: string
  name: string
  price: number // cents
}

type Sale = {
  id: string
  number: string
  time: string
  items: number
  total: number // cents
  status: SyncStatus
  note?: string
}

const PRODUCTS: Product[] = [
  { id: "bread", name: "Sourdough loaf", price: 650 },
  { id: "oat-milk", name: "Oat milk, 1 L", price: 249 },
  { id: "eggs", name: "Free-range eggs, 12", price: 425 },
  { id: "apples", name: "Apples, 1 kg", price: 329 },
  { id: "beans", name: "Coffee beans, 250 g", price: 1290 },
]

const SEED_SALES: Sale[] = [
  { id: "s-412", number: "412", time: "08:47", items: 4, total: 2196, status: "synced" },
  { id: "s-413", number: "413", time: "09:02", items: 2, total: 1690, status: "synced" },
  {
    id: "s-414",
    number: "414",
    time: "09:15",
    items: 3,
    total: 1050,
    status: "failed",
    note: "Coffee beans price changed after this sale was saved.",
  },
]

const FIRST_SALE_NUMBER = 415

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)
}

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
}

function plural(count: number, word: string) {
  return `${count} ${count === 1 ? word : `${word}s`}`
}

function SaleStatusBadge({ status }: { status: SyncStatus }) {
  if (status === "synced") {
    return (
      <Badge variant="success">
        <CircleCheck className="size-3.5" />
        Synced
      </Badge>
    )
  }
  if (status === "failed") {
    return (
      <Badge variant="destructive">
        <CircleX className="size-3.5" />
        Failed to sync
      </Badge>
    )
  }
  return (
    <Badge variant="info">
      <Clock className="size-3.5" />
      Waiting to sync
    </Badge>
  )
}

export default function FernhillPointOfSale() {
  const [online, setOnline] = useState(true)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [sales, setSales] = useState<Sale[]>(SEED_SALES)
  const [nextNumber, setNextNumber] = useState(FIRST_SALE_NUMBER)

  const cartLines = PRODUCTS.flatMap((product) => {
    const qty = cart[product.id] ?? 0
    return qty > 0 ? [{ product, qty }] : []
  })
  const cartCount = cartLines.reduce((sum, line) => sum + line.qty, 0)
  const cartTotal = cartLines.reduce((sum, line) => sum + line.qty * line.product.price, 0)

  const pendingCount = sales.filter((s) => s.status === "pending").length
  const failedCount = sales.filter((s) => s.status === "failed").length
  const syncedCount = sales.filter((s) => s.status === "synced").length
  const syncedShare = sales.length === 0 ? 100 : Math.round((syncedCount / sales.length) * 100)

  // Sync runs only while online, one sale at a time, oldest first.
  useEffect(() => {
    if (!online) return
    const target = sales.find((s) => s.status === "pending")
    if (!target) return
    const timer = setTimeout(() => {
      setSales((prev) =>
        prev.map((s) => (s.id === target.id ? { ...s, status: "synced" } : s))
      )
      toast.success(`Sale #${target.number} synced`)
    }, 1200)
    return () => clearTimeout(timer)
  }, [online, sales])

  function changeQty(productId: string, delta: number) {
    setCart((prev) => ({ ...prev, [productId]: Math.max(0, (prev[productId] ?? 0) + delta) }))
  }

  function chargeCart() {
    if (cartCount === 0) return
    const number = String(nextNumber)
    const sale: Sale = {
      id: `s-${number}`,
      number,
      time: formatTime(new Date()),
      items: cartCount,
      total: cartTotal,
      status: "pending",
    }
    setSales((prev) => [...prev, sale])
    setNextNumber((n) => n + 1)
    setCart({})
    if (online) {
      toast.success(`Sale #${number} recorded`)
    } else {
      toast.success(`Sale #${number} saved on this register`, {
        description: "It will sync when the connection returns.",
      })
    }
  }

  function retrySale(id: string) {
    setSales((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "pending", note: undefined } : s))
    )
  }

  const recentFirst = [...sales].reverse()

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Point of sale</h1>
            <p className="text-sm text-muted-foreground">Fernhill Market · Register 2</p>
          </div>
          <div className="flex items-center gap-3">
            {online ? (
              <Badge variant="success">
                <Wifi className="size-3.5" />
                Online
              </Badge>
            ) : (
              <Badge variant="warning">
                <WifiOff className="size-3.5" />
                Offline
              </Badge>
            )}
            <Button variant="outline" onClick={() => setOnline((v) => !v)}>
              {online ? "Simulate connection drop" : "Restore connection"}
            </Button>
          </div>
        </header>

        {!online && (
          <Alert variant="warning">
            <WifiOff />
            <AlertTitle>You are offline. Sales keep working.</AlertTitle>
            <AlertDescription>
              Each sale is saved on this register and nothing is lost.{" "}
              {plural(pendingCount, "sale")} will upload automatically when the connection returns.
            </AlertDescription>
          </Alert>
        )}

        {online && pendingCount > 0 && (
          <Alert variant="info">
            <CloudUpload />
            <AlertTitle>Connection restored. Syncing sales.</AlertTitle>
            <AlertDescription>
              {plural(pendingCount, "sale")} waiting to upload. They go up one at a time, oldest first.
            </AlertDescription>
          </Alert>
        )}

        {online && failedCount > 0 && (
          <Alert variant="destructive">
            <CircleX />
            <AlertTitle>{plural(failedCount, "sale")} did not sync</AlertTitle>
            <AlertDescription>
              The sale is still saved on this register. Check the note in the sales table, then retry the sync.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <Card>
            <CardHeader>
              <CardTitle>New sale</CardTitle>
              <CardDescription>
                {online
                  ? "Add items to the sale."
                  : "Offline: add items and charge as usual. The sale waits here until sync."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {PRODUCTS.map((product) => {
                  const qty = cart[product.id] ?? 0
                  return (
                    <li key={product.id} className="flex items-center justify-between gap-4 py-3">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{formatMoney(product.price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          aria-label={`Remove one ${product.name}`}
                          disabled={qty === 0}
                          onClick={() => changeQty(product.id, -1)}
                        >
                          <Minus />
                        </Button>
                        <span className="w-6 text-center tabular-nums" aria-live="polite">
                          {qty}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          aria-label={`Add one ${product.name}`}
                          onClick={() => changeQty(product.id, 1)}
                        >
                          <Plus />
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </CardContent>
            <CardFooter className="flex-col items-stretch gap-3 border-t border-border pt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{plural(cartCount, "item")}</span>
                <span className="text-lg font-semibold tabular-nums">{formatMoney(cartTotal)}</span>
              </div>
              <Button size="lg" className="w-full" disabled={cartCount === 0} onClick={chargeCart}>
                {cartCount === 0 ? "Add items to charge" : `Charge ${formatMoney(cartTotal)}`}
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sales on this register</CardTitle>
              <CardDescription>
                {syncedCount} of {sales.length} synced to the head office.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <Progress value={syncedShare} aria-label={`${syncedShare}% of sales synced`} />
                <p className="text-sm text-muted-foreground">
                  {syncedShare}% synced · {plural(pendingCount, "sale")} waiting · {plural(failedCount, "sale")} failed
                </p>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sale</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Sync</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentFirst.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell>
                        <p className="font-medium">#{sale.number}</p>
                        <p className="text-sm text-muted-foreground">{plural(sale.items, "item")}</p>
                      </TableCell>
                      <TableCell className="tabular-nums">{sale.time}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatMoney(sale.total)}</TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <SaleStatusBadge status={sale.status} />
                          {sale.note && <p className="text-sm text-muted-foreground">{sale.note}</p>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {sale.status === "failed" && (
                          <Button variant="outline" onClick={() => retrySale(sale.id)}>
                            <RefreshCw />
                            Retry sync
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster position="bottom-right" />
    </main>
  )
}
