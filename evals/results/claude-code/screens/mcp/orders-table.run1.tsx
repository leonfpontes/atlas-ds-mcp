import { useMemo, useState } from "react"
import { CircleCheck, Package, RotateCcw, Truck, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded"

type Order = {
  id: string
  number: string
  customer: string
  items: string[]
  total: number
  status: OrderStatus
}

const TODAY_LABEL = "Monday, 7 December 2026"

const ORDERS: Order[] = [
  {
    id: "ord-1",
    number: "FM-20261207-001",
    customer: "Eleanor Hughes",
    items: ["Sourdough loaf × 1", "Oat milk 1 L × 2"],
    total: 18.5,
    status: "paid",
  },
  {
    id: "ord-2",
    number: "FM-20261207-002",
    customer: "Marcus Bell",
    items: ["Free-range eggs 12 × 1", "Cheddar 400 g × 1"],
    total: 24.9,
    status: "packing",
  },
  {
    id: "ord-3",
    number: "FM-20261207-003",
    customer: "Priya Raman",
    items: ["Organic apples 1 kg × 2", "Granola 500 g × 1"],
    total: 16.75,
    status: "shipped",
  },
  {
    id: "ord-4",
    number: "FM-20261207-004",
    customer: "Tom Okafor",
    items: ["Coffee beans 250 g × 3"],
    total: 39.0,
    status: "refunded",
  },
  {
    id: "ord-5",
    number: "FM-20261207-005",
    customer: "Sofia Lindqvist",
    items: ["Tomatoes 500 g × 1", "Basil plant × 1", "Olive oil 500 ml × 1"],
    total: 31.2,
    status: "paid",
  },
  {
    id: "ord-6",
    number: "FM-20261207-006",
    customer: "Daniel Kim",
    items: ["Whole chicken 1.6 kg × 1", "Potatoes 2 kg × 1"],
    total: 27.4,
    status: "packing",
  },
]

const STATUS_STYLES: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: LucideIcon }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: RotateCcw },
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export default function OrdersTablePage() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (needle === "") return ORDERS
    return ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(needle) ||
        order.customer.toLowerCase().includes(needle),
    )
  }, [query])

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market admin</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s orders</CardTitle>
          <CardDescription>
            {TODAY_LABEL} · {ORDERS.length} orders
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex max-w-sm flex-col gap-2">
            <label htmlFor="order-search" className="text-sm font-medium text-foreground">
              Search orders
            </label>
            <Input
              id="order-search"
              type="search"
              placeholder="Order number or customer"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                    No orders match &ldquo;{query.trim()}&rdquo;.
                  </TableCell>
                </TableRow>
              ) : (
                visibleOrders.map((order) => {
                  const status = STATUS_STYLES[order.status]
                  const StatusIcon = status.icon
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.number}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="text-muted-foreground">{order.items.join(", ")}</TableCell>
                      <TableCell className="text-right tabular-nums">{currency.format(order.total)}</TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          <StatusIcon aria-hidden="true" />
                          {status.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
