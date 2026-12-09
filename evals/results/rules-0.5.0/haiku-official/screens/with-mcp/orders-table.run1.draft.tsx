import { useMemo, useState } from "react"
import { CircleCheck, Package, Truck, Undo2 } from "lucide-react"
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
  number: string
  customer: string
  items: string[]
  total: number
  status: OrderStatus
}

const STATUS_CONFIG = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "secondary", icon: Undo2 },
} as const

const ORDERS: Order[] = [
  {
    number: "#1048",
    customer: "Maya Okafor",
    items: ["Sourdough loaf", "Oat milk 1 L", "Free-range eggs"],
    total: 24.5,
    status: "packing",
  },
  {
    number: "#1047",
    customer: "Tom Brennan",
    items: ["Coffee beans 500 g", "Dark chocolate bar"],
    total: 38.9,
    status: "paid",
  },
  {
    number: "#1046",
    customer: "Priya Raman",
    items: ["Seasonal fruit box", "Greek yogurt"],
    total: 52.0,
    status: "shipped",
  },
  {
    number: "#1045",
    customer: "Lucas Meyer",
    items: ["Olive oil 750 ml"],
    total: 16.75,
    status: "refunded",
  },
  {
    number: "#1044",
    customer: "Hana Sato",
    items: ["Cheddar 400 g", "Rye crackers", "Apple cider"],
    total: 41.2,
    status: "paid",
  },
  {
    number: "#1043",
    customer: "Daniel Ruiz",
    items: ["Tomatoes 1 kg", "Basil bunch", "Mozzarella"],
    total: 19.3,
    status: "packing",
  },
  {
    number: "#1042",
    customer: "Grace Whitfield",
    items: ["Organic chicken thighs", "Brown rice 2 kg"],
    total: 67.8,
    status: "shipped",
  },
  {
    number: "#1041",
    customer: "Amir Hosseini",
    items: ["Mineral water 12-pack"],
    total: 8.4,
    status: "paid",
  },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function OrdersPage() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (term === "") return ORDERS
    return ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(term) ||
        order.customer.toLowerCase().includes(term) ||
        order.items.some((item) => item.toLowerCase().includes(term))
    )
  }, [query])

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date())

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market, {today}</p>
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
            <label htmlFor="order-search" className="text-sm font-medium text-foreground">
              Search orders
            </label>
            <Input
              id="order-search"
              type="search"
              placeholder="Order number, customer or item"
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
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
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
                    <TableRow key={order.number}>
                      <TableCell className="font-medium text-foreground">{order.number}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {order.items.length} {order.items.length === 1 ? "item" : "items"}:{" "}
                        {order.items.join(", ")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          <StatusIcon />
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
        </CardContent>
      </Card>
    </main>
  )
}
