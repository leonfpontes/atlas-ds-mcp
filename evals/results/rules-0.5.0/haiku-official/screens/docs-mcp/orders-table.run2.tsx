import { useMemo, useState } from "react"
import { CircleCheck, Package, RotateCcw, Truck } from "lucide-react"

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

type OrderItem = {
  name: string
  quantity: number
}

type Order = {
  id: string
  number: string
  customer: string
  items: OrderItem[]
  total: number
  status: OrderStatus
}

const ORDERS: Order[] = [
  {
    id: "ord-1048",
    number: "#1048",
    customer: "Amara Okafor",
    items: [
      { name: "Sourdough loaf", quantity: 2 },
      { name: "Oat milk 1L", quantity: 1 },
      { name: "Free-range eggs (12)", quantity: 1 },
    ],
    total: 24.5,
    status: "paid",
  },
  {
    id: "ord-1047",
    number: "#1047",
    customer: "Lukas Brandt",
    items: [
      { name: "Organic apples (1kg)", quantity: 2 },
      { name: "Greek yoghurt 500g", quantity: 3 },
    ],
    total: 38.9,
    status: "packing",
  },
  {
    id: "ord-1046",
    number: "#1046",
    customer: "Priya Raman",
    items: [{ name: "Dark roast coffee beans 250g", quantity: 2 }],
    total: 31.0,
    status: "shipped",
  },
  {
    id: "ord-1045",
    number: "#1045",
    customer: "Tomás Vidal",
    items: [
      { name: "Cheddar block 400g", quantity: 1 },
      { name: "Rye crispbread", quantity: 2 },
      { name: "Strawberry jam", quantity: 1 },
    ],
    total: 17.75,
    status: "refunded",
  },
  {
    id: "ord-1044",
    number: "#1044",
    customer: "Hannah Lindqvist",
    items: [
      { name: "Salmon fillet 300g", quantity: 2 },
      { name: "Baby spinach 200g", quantity: 1 },
    ],
    total: 46.2,
    status: "packing",
  },
  {
    id: "ord-1043",
    number: "#1043",
    customer: "Diego Herrera",
    items: [{ name: "Mixed berries 500g", quantity: 1 }, { name: "Granola 1kg", quantity: 1 }],
    total: 19.4,
    status: "paid",
  },
  {
    id: "ord-1042",
    number: "#1042",
    customer: "Sofia Lindberg",
    items: [
      { name: "Olive oil extra virgin 750ml", quantity: 1 },
      { name: "Sea salt flakes", quantity: 1 },
    ],
    total: 28.6,
    status: "shipped",
  },
  {
    id: "ord-1041",
    number: "#1041",
    customer: "Kwame Mensah",
    items: [{ name: "Whole chicken 1.5kg", quantity: 1 }, { name: "Basmati rice 2kg", quantity: 1 }],
    total: 42.0,
    status: "paid",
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

const formatMoney = (amount: number) => `$${amount.toFixed(2)}`

export default function OrdersPage() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (term === "") return ORDERS
    return ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(term) ||
        order.customer.toLowerCase().includes(term)
    )
  }, [query])

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market, today</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s orders</CardTitle>
          <CardDescription>
            {visibleOrders.length} of {ORDERS.length} orders shown
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex max-w-sm flex-col gap-2">
            <label htmlFor="order-search" className="text-sm font-medium">
              Search orders
            </label>
            <Input
              id="order-search"
              type="search"
              placeholder="Order number or customer"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
            />
          </div>

          <Table aria-label="Today's orders">
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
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
                  const status = STATUS_BADGE[order.status]
                  const StatusIcon = status.icon
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.number}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>
                        <ul className="flex flex-col gap-0.5 text-sm text-muted-foreground">
                          {order.items.map((item) => (
                            <li key={item.name}>
                              {item.quantity} × {item.name}
                            </li>
                          ))}
                        </ul>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          <StatusIcon aria-hidden="true" />
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatMoney(order.total)}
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
