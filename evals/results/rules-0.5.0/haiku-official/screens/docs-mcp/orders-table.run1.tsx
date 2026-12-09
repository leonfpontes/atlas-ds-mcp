import { useMemo, useState } from "react"
import { CircleCheck, Package, RotateCcw, Search, Truck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
    id: "1",
    number: "FM-1048",
    customer: "Amara Okafor",
    items: ["Sourdough loaf", "Oat milk 1L", "Free-range eggs (12)"],
    total: 24.5,
    status: "packing",
  },
  {
    id: "2",
    number: "FM-1047",
    customer: "Liam Brennan",
    items: ["Organic apples (1kg)", "Greek yogurt"],
    total: 11.8,
    status: "paid",
  },
  {
    id: "3",
    number: "FM-1046",
    customer: "Sofia Marchetti",
    items: ["Cold brew coffee", "Dark chocolate bar", "Granola"],
    total: 36.2,
    status: "shipped",
  },
  {
    id: "4",
    number: "FM-1045",
    customer: "Noah Lindqvist",
    items: ["Salmon fillet (500g)"],
    total: 18.9,
    status: "refunded",
  },
  {
    id: "5",
    number: "FM-1044",
    customer: "Priya Raman",
    items: ["Basmati rice (5kg)", "Lentils (1kg)", "Turmeric powder"],
    total: 42.75,
    status: "paid",
  },
  {
    id: "6",
    number: "FM-1043",
    customer: "Ethan Walsh",
    items: ["Mixed salad bag", "Cherry tomatoes", "Feta block"],
    total: 15.4,
    status: "packing",
  },
  {
    id: "7",
    number: "FM-1042",
    customer: "Chloe Dubois",
    items: ["Oat milk 1L", "Almond butter"],
    total: 9.6,
    status: "shipped",
  },
  {
    id: "8",
    number: "FM-1041",
    customer: "Mateo Fernández",
    items: ["Ground beef (750g)", "Burger buns (6)"],
    total: 21.3,
    status: "paid",
  },
]

const STATUS_BADGE: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive"
    icon: typeof CircleCheck
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: RotateCcw },
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function OrdersPage() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q === "") return ORDERS
    return ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q)
    )
  }, [query])

  return (
    <main className="min-h-screen bg-background p-6 text-foreground md:p-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market, orders placed today.
          </p>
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
              <label
                htmlFor="order-search"
                className="text-sm font-medium text-foreground"
              >
                Search orders
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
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

            <div className="rounded-md border border-border">
              <Table>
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
                      <TableCell
                        colSpan={5}
                        className="py-8 text-center text-muted-foreground"
                      >
                        No orders match &ldquo;{query.trim()}&rdquo;.
                      </TableCell>
                    </TableRow>
                  ) : (
                    visibleOrders.map((order) => {
                      const status = STATUS_BADGE[order.status]
                      const StatusIcon = status.icon
                      return (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium tabular-nums">
                            {order.number}
                          </TableCell>
                          <TableCell>{order.customer}</TableCell>
                          <TableCell className="text-muted-foreground">
                            <span className="block max-w-xs truncate">
                              {order.items.join(", ")}
                            </span>
                            <span className="text-xs">
                              {order.items.length}{" "}
                              {order.items.length === 1 ? "item" : "items"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={status.variant}>
                              <StatusIcon aria-hidden="true" />
                              {status.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {currency.format(order.total)}
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
