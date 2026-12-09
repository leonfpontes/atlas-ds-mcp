import { useMemo, useState } from "react"
import { CircleCheck, Package, RotateCcw, Truck, Search } from "lucide-react"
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

const ORDERS: Order[] = [
  {
    id: "o-1001",
    number: "FM-1001",
    customer: "Ada Lindqvist",
    items: ["Sourdough loaf", "Oat milk 1L"],
    total: 14.5,
    status: "paid",
  },
  {
    id: "o-1002",
    number: "FM-1002",
    customer: "Tomas Reyes",
    items: ["Free-range eggs (12)", "Greek yoghurt 500g", "Blueberries 250g"],
    total: 27.8,
    status: "packing",
  },
  {
    id: "o-1003",
    number: "FM-1003",
    customer: "Mei Tanaka",
    items: ["Organic kale", "Lemon", "Olive oil 500ml"],
    total: 22.4,
    status: "shipped",
  },
  {
    id: "o-1004",
    number: "FM-1004",
    customer: "Jonas Becker",
    items: ["Cold brew coffee 4-pack"],
    total: 18.0,
    status: "refunded",
  },
  {
    id: "o-1005",
    number: "FM-1005",
    customer: "Priya Nair",
    items: ["Basmati rice 2kg", "Lentils 1kg", "Garam masala"],
    total: 36.25,
    status: "paid",
  },
  {
    id: "o-1006",
    number: "FM-1006",
    customer: "Sam Okafor",
    items: ["Dark chocolate 70%", "Sea salt caramels"],
    total: 9.9,
    status: "packing",
  },
  {
    id: "o-1007",
    number: "FM-1007",
    customer: "Lena Fischer",
    items: ["Mixed salad bag", "Cherry tomatoes 500g"],
    total: 11.75,
    status: "shipped",
  },
]

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: typeof CircleCheck }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: RotateCcw },
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, variant, icon: Icon } = STATUS_BADGE[status]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}

export default function OrdersTablePage() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (term === "") return ORDERS
    return ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(term) ||
        order.customer.toLowerCase().includes(term),
    )
  }, [query])

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market, Monday 7 December 2026</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s orders</CardTitle>
          <CardDescription>
            {visibleOrders.length} of {ORDERS.length} orders shown
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="order-search" className="text-sm font-medium text-foreground">
              Search orders
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="order-search"
                type="search"
                placeholder="Order number or customer"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="pl-9"
              />
            </div>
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
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No orders match &ldquo;{query.trim()}&rdquo;.
                  </TableCell>
                </TableRow>
              ) : (
                visibleOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.number}</TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell className="text-muted-foreground">{order.items.join(", ")}</TableCell>
                    <TableCell className="text-right tabular-nums">{currency.format(order.total)}</TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
