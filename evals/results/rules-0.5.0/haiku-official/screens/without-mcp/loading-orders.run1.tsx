import { useEffect, useMemo, useState } from "react"
import { Download, RefreshCw, Search } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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

const LOAD_DELAY_MS = 1500
const SKELETON_ROWS = 6

const ORDERS: Order[] = [
  {
    id: "FM-10482",
    customer: "Amara Okafor",
    placedAt: "2025-03-14T09:12:00Z",
    items: 3,
    total: 48.5,
    status: "delivered",
  },
  {
    id: "FM-10483",
    customer: "Lukas Brandt",
    placedAt: "2025-03-14T10:03:00Z",
    items: 1,
    total: 12.0,
    status: "shipped",
  },
  {
    id: "FM-10484",
    customer: "Priya Raman",
    placedAt: "2025-03-14T11:47:00Z",
    items: 5,
    total: 86.25,
    status: "packed",
  },
  {
    id: "FM-10485",
    customer: "Tomás Herrera",
    placedAt: "2025-03-14T13:20:00Z",
    items: 2,
    total: 31.4,
    status: "pending",
  },
  {
    id: "FM-10486",
    customer: "Hana Yamamoto",
    placedAt: "2025-03-14T14:05:00Z",
    items: 4,
    total: 64.9,
    status: "cancelled",
  },
  {
    id: "FM-10487",
    customer: "Daniel Mensah",
    placedAt: "2025-03-14T15:31:00Z",
    items: 2,
    total: 27.75,
    status: "shipped",
  },
  {
    id: "FM-10488",
    customer: "Sofia Lindqvist",
    placedAt: "2025-03-14T16:18:00Z",
    items: 6,
    total: 103.2,
    status: "pending",
  },
]

const STATUS_VARIANT: Record<
  OrderStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "outline",
  packed: "secondary",
  shipped: "default",
  delivered: "secondary",
  cancelled: "destructive",
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const dateTime = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
})

export default function FernhillMarketOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => {
      setOrders(ORDERS)
      setIsLoading(false)
      toast.success(`Loaded ${ORDERS.length} orders`)
    }, LOAD_DELAY_MS)

    return () => clearTimeout(timer)
  }, [reloadKey])

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return orders
    return orders.filter(
      (order) =>
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.status.includes(q)
    )
  }, [orders, query])

  const handleExport = () => {
    toast.success("Export started", {
      description: `${visibleOrders.length} orders will be downloaded as CSV.`,
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Fernhill Market
        </h1>
        <p className="text-sm text-muted-foreground">
          Review and manage incoming customer orders.
        </p>
      </header>

      <Card aria-busy={isLoading}>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle>Orders</CardTitle>
            <CardDescription>
              {isLoading
                ? "Loading orders…"
                : `${visibleOrders.length} of ${orders.length} orders`}
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search orders"
                aria-label="Search orders"
                disabled={isLoading}
                className="w-56 pl-8"
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              aria-label="Reload orders"
              disabled={isLoading}
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw className={isLoading ? "animate-spin" : ""} />
            </Button>
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={isLoading || visibleOrders.length === 0}
            >
              <Download />
              Export
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Placed</TableHead>
                <TableHead className="text-right">Items</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading &&
                Array.from({ length: SKELETON_ROWS }, (_, index) => (
                  <TableRow key={`skeleton-${index}`}>
                    <TableCell>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-36" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-28" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="ml-auto h-4 w-8" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="ml-auto h-4 w-16" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </TableCell>
                  </TableRow>
                ))}

              {!isLoading && visibleOrders.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No orders match “{query}”.
                  </TableCell>
                </TableRow>
              )}

              {!isLoading &&
                visibleOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {dateTime.format(new Date(order.placedAt))}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {order.items}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currency.format(order.total)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={STATUS_VARIANT[order.status]}
                        className="capitalize"
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>

          <span className="sr-only" role="status">
            {isLoading ? "Loading orders" : `${visibleOrders.length} orders shown`}
          </span>
        </CardContent>
      </Card>
    </div>
  )
}
