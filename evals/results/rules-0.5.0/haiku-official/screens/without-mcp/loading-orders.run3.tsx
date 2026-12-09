import { useEffect, useMemo, useState } from "react"
import { Package, RefreshCw, Search } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type OrderStatus = "pending" | "packed" | "shipped" | "delivered" | "cancelled"

type Order = {
  id: string
  customer: string
  placedAt: string
  items: number
  total: number
  status: OrderStatus
}

const ORDERS: Order[] = [
  { id: "FM-10482", customer: "Ada Lindqvist", placedAt: "Mar 14, 2025", items: 4, total: 86.5, status: "delivered" },
  { id: "FM-10483", customer: "Miguel Restrepo", placedAt: "Mar 14, 2025", items: 2, total: 24.0, status: "shipped" },
  { id: "FM-10484", customer: "Priya Nair", placedAt: "Mar 15, 2025", items: 7, total: 142.75, status: "packed" },
  { id: "FM-10485", customer: "Tomasz Kowalski", placedAt: "Mar 15, 2025", items: 1, total: 12.99, status: "pending" },
  { id: "FM-10486", customer: "Grace Okafor", placedAt: "Mar 16, 2025", items: 3, total: 58.2, status: "shipped" },
  { id: "FM-10487", customer: "Lukas Brandt", placedAt: "Mar 16, 2025", items: 5, total: 97.4, status: "cancelled" },
  { id: "FM-10488", customer: "Sofia Almeida", placedAt: "Mar 17, 2025", items: 2, total: 31.5, status: "pending" },
  { id: "FM-10489", customer: "Hiro Tanaka", placedAt: "Mar 17, 2025", items: 6, total: 119.0, status: "packed" },
]

const STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pending: { label: "Pending", variant: "outline" },
  packed: { label: "Packed", variant: "secondary" },
  shipped: { label: "Shipped", variant: "default" },
  delivered: { label: "Delivered", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "destructive" },
}

const SKELETON_ROW_COUNT = 6

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const loadOrders = (): Promise<Order[]> =>
  new Promise((resolve) => {
    setTimeout(() => resolve(ORDERS), 1400)
  })

export default function FernhillMarketOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)

    loadOrders().then((data) => {
      if (cancelled) return
      setOrders(data)
      setIsLoading(false)
      if (reloadKey > 0) {
        toast.success("Orders updated")
      }
    })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const filteredOrders = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return orders
    return orders.filter(
      (order) =>
        order.id.toLowerCase().includes(normalized) ||
        order.customer.toLowerCase().includes(normalized)
    )
  }, [orders, query])

  const handleRefresh = () => {
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="flex min-h-screen flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Package className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Orders</h1>
            <p className="text-sm text-muted-foreground">Fernhill Market</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by order or customer"
              disabled={isLoading}
              className="w-72 pl-8"
              aria-label="Search orders"
            />
          </div>
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={isLoading ? "size-4 animate-spin" : "size-4"} />
            Refresh
          </Button>
        </div>
      </header>

      <div className="overflow-hidden rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-32">Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Placed</TableHead>
              <TableHead className="text-right">Items</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading &&
              Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-36" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="ml-auto h-4 w-8" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="ml-auto h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                </TableRow>
              ))}

            {!isLoading && filteredOrders.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-32 text-center text-muted-foreground"
                >
                  No orders match “{query.trim()}”.
                </TableCell>
              </TableRow>
            )}

            {!isLoading &&
              filteredOrders.map((order) => {
                const status = STATUS_META[order.status]
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium tabular-nums">
                      {order.id}
                    </TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.placedAt}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {order.items}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currencyFormatter.format(order.total)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
