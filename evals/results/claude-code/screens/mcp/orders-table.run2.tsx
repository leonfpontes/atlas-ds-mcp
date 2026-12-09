import { useMemo, useState } from "react"
import { CircleCheck, Package, PackageCheck, Undo2, Search } from "lucide-react"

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
  customer: string
  items: OrderItem[]
  total: number
  status: OrderStatus
}

const TODAY_LABEL = "Monday, 7 December 2026"

const ORDERS: Order[] = [
  {
    id: "FM-10421",
    customer: "Amara Okafor",
    items: [
      { name: "Sourdough loaf", quantity: 2 },
      { name: "Oat milk 1 L", quantity: 1 },
    ],
    total: 14.5,
    status: "paid",
  },
  {
    id: "FM-10422",
    customer: "Lukas Brandt",
    items: [
      { name: "Free-range eggs (12)", quantity: 1 },
      { name: "Cheddar 400 g", quantity: 1 },
      { name: "Apples", quantity: 6 },
    ],
    total: 28.75,
    status: "packing",
  },
  {
    id: "FM-10423",
    customer: "Priya Raman",
    items: [{ name: "Organic coffee beans 1 kg", quantity: 1 }],
    total: 22.0,
    status: "shipped",
  },
  {
    id: "FM-10424",
    customer: "Tomás Herrera",
    items: [
      { name: "Olive oil 500 ml", quantity: 1 },
      { name: "Dark chocolate 85%", quantity: 3 },
    ],
    total: 41.2,
    status: "refunded",
  },
  {
    id: "FM-10425",
    customer: "Hannah Lindqvist",
    items: [{ name: "Mixed salad box", quantity: 2 }],
    total: 19.9,
    status: "packing",
  },
  {
    id: "FM-10426",
    customer: "Kwame Mensah",
    items: [
      { name: "Whole chicken", quantity: 1 },
      { name: "Basmati rice 2 kg", quantity: 1 },
    ],
    total: 36.4,
    status: "paid",
  },
]

const STATUS_BADGES: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive"
    icon: typeof CircleCheck
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: PackageCheck },
  refunded: { label: "Refunded", variant: "destructive", icon: Undo2 },
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function formatItems(items: OrderItem[]): string {
  return items.map((item) => `${item.quantity} × ${item.name}`).join(", ")
}

export default function OrdersTable() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (needle === "") return ORDERS
    return ORDERS.filter(
      (order) =>
        order.id.toLowerCase().includes(needle) ||
        order.customer.toLowerCase().includes(needle)
    )
  }, [query])

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market · {TODAY_LABEL}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s orders</CardTitle>
          <CardDescription>
            {visibleOrders.length} of {ORDERS.length} orders shown
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:max-w-sm">
            <label htmlFor="order-search" className="text-sm font-medium">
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
                <TableHead>Order number</TableHead>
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
                  const status = STATUS_BADGES[order.status]
                  const StatusIcon = status.icon
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="max-w-xs whitespace-normal text-muted-foreground">
                        {formatItems(order.items)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {currency.format(order.total)}
                      </TableCell>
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
