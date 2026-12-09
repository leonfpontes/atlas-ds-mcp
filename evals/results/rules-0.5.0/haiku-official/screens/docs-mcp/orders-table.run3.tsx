import { useMemo, useState } from "react"
import { CircleCheck, Package, Search, Truck, Undo2, type LucideIcon } from "lucide-react"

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
  items: string
  total: number
  status: OrderStatus
}

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: LucideIcon }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: Undo2 },
}

const TODAY_ORDERS: Order[] = [
  {
    id: "ord-1042",
    number: "#1042",
    customer: "Amara Okafor",
    items: "2 × Sourdough loaf, 1 × Oat milk",
    total: 84.0,
    status: "paid",
  },
  {
    id: "ord-1043",
    number: "#1043",
    customer: "Luca Moretti",
    items: "3 × Free-range eggs (12 pack)",
    total: 27.5,
    status: "packing",
  },
  {
    id: "ord-1044",
    number: "#1044",
    customer: "Priya Raman",
    items: "1 × Organic box, 2 × Kombucha",
    total: 62.9,
    status: "shipped",
  },
  {
    id: "ord-1045",
    number: "#1045",
    customer: "Tom Haddad",
    items: "1 × Cheese selection",
    total: 45.0,
    status: "refunded",
  },
  {
    id: "ord-1046",
    number: "#1046",
    customer: "Sofia Lindqvist",
    items: "4 × Seasonal fruit, 1 × Honey jar",
    total: 38.4,
    status: "paid",
  },
  {
    id: "ord-1047",
    number: "#1047",
    customer: "Daniel Kim",
    items: "2 × Cold brew coffee, 1 × Granola",
    total: 31.75,
    status: "packing",
  },
  {
    id: "ord-1048",
    number: "#1048",
    customer: "Ren Tanaka",
    items: "1 × Family veg box",
    total: 58.0,
    status: "shipped",
  },
]

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export default function OrdersPage() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (term === "") return TODAY_ORDERS
    return TODAY_ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(term) ||
        order.customer.toLowerCase().includes(term)
    )
  }, [query])

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market, today</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s orders</CardTitle>
          <CardDescription>
            {visibleOrders.length} of {TODAY_ORDERS.length} orders shown
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:max-w-sm">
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
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Order number or customer"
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
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                    No orders match “{query.trim()}”.
                  </TableCell>
                </TableRow>
              ) : (
                visibleOrders.map((order) => {
                  const status = STATUS_CONFIG[order.status]
                  const StatusIcon = status.icon
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium text-foreground">{order.number}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="text-muted-foreground">{order.items}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {currency.format(order.total)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          <StatusIcon aria-hidden="true" className="size-3.5" />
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
