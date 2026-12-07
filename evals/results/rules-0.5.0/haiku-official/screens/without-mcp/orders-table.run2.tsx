import { useMemo, useState } from "react"
import { Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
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
  orderNumber: string
  customer: string
  items: OrderItem[]
  totalCents: number
  status: OrderStatus
}

const ORDERS: Order[] = [
  {
    id: "ord_1001",
    orderNumber: "FM-10421",
    customer: "Eleanor Whitfield",
    items: [
      { name: "Sourdough loaf", quantity: 2 },
      { name: "Oat milk 1L", quantity: 1 },
      { name: "Free-range eggs (12)", quantity: 1 },
    ],
    totalCents: 1875,
    status: "packing",
  },
  {
    id: "ord_1002",
    orderNumber: "FM-10422",
    customer: "Marcus Oyelaran",
    items: [
      { name: "Organic apples (1kg)", quantity: 2 },
      { name: "Greek yogurt 500g", quantity: 3 },
    ],
    totalCents: 1342,
    status: "paid",
  },
  {
    id: "ord_1003",
    orderNumber: "FM-10423",
    customer: "Priya Raghunathan",
    items: [
      { name: "Single-origin coffee beans 250g", quantity: 1 },
      { name: "Dark chocolate 70%", quantity: 2 },
    ],
    totalCents: 2460,
    status: "shipped",
  },
  {
    id: "ord_1004",
    orderNumber: "FM-10424",
    customer: "Tomasz Nowak",
    items: [
      { name: "Wild salmon fillet", quantity: 1 },
      { name: "Lemons (6)", quantity: 1 },
    ],
    totalCents: 4120,
    status: "refunded",
  },
  {
    id: "ord_1005",
    orderNumber: "FM-10425",
    customer: "Harriet Lindqvist",
    items: [
      { name: "Mixed salad leaves", quantity: 2 },
      { name: "Cherry tomatoes 250g", quantity: 2 },
      { name: "Feta block 200g", quantity: 1 },
    ],
    totalCents: 1699,
    status: "packing",
  },
  {
    id: "ord_1006",
    orderNumber: "FM-10426",
    customer: "Kwame Mensah",
    items: [{ name: "Family pack chicken thighs", quantity: 1 }],
    totalCents: 1150,
    status: "paid",
  },
  {
    id: "ord_1007",
    orderNumber: "FM-10427",
    customer: "Sofia Delgado",
    items: [
      { name: "Almond flour 1kg", quantity: 1 },
      { name: "Maple syrup 250ml", quantity: 1 },
      { name: "Blueberries 300g", quantity: 2 },
    ],
    totalCents: 3085,
    status: "shipped",
  },
  {
    id: "ord_1008",
    orderNumber: "FM-10428",
    customer: "Jonah Brightwell",
    items: [
      { name: "Sparkling water 12-pack", quantity: 1 },
      { name: "Sea salt crisps", quantity: 3 },
    ],
    totalCents: 2290,
    status: "paid",
  },
]

const STATUS_LABELS: Record<OrderStatus, string> = {
  paid: "Paid",
  packing: "Packing",
  shipped: "Shipped",
  refunded: "Refunded",
}

const STATUS_CLASSES: Record<OrderStatus, string> = {
  paid: "bg-blue-100 text-blue-800 border-blue-200",
  packing: "bg-amber-100 text-amber-800 border-amber-200",
  shipped: "bg-emerald-100 text-emerald-800 border-emerald-200",
  refunded: "bg-rose-100 text-rose-800 border-rose-200",
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function formatTotal(cents: number) {
  return currencyFormatter.format(cents / 100)
}

function summarizeItems(items: OrderItem[]) {
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const preview = items
    .map((item) => `${item.quantity}× ${item.name}`)
    .join(", ")
  return { count, preview }
}

export default function OrdersPage() {
  const [query, setQuery] = useState("")

  const filteredOrders = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return ORDERS

    return ORDERS.filter((order) => {
      const haystack = [
        order.orderNumber,
        order.customer,
        STATUS_LABELS[order.status],
        ...order.items.map((item) => item.name),
      ]
        .join(" ")
        .toLowerCase()

      return haystack.includes(term)
    })
  }, [query])

  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Today&apos;s orders</h1>
        <p className="text-sm text-muted-foreground">
          {filteredOrders.length} of {ORDERS.length} orders shown
        </p>
      </header>

      <div className="relative max-w-sm">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by order, customer, item or status"
          aria-label="Search orders"
          className="pl-9"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[140px]">Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="w-[120px]">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  No orders match &ldquo;{query}&rdquo;.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => {
                const { count, preview } = summarizeItems(order.items)
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium tabular-nums">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell className="max-w-[360px]">
                      <div className="flex flex-col">
                        <span className="text-sm">
                          {count} {count === 1 ? "item" : "items"}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {preview}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatTotal(order.totalCents)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={STATUS_CLASSES[order.status]}
                      >
                        {STATUS_LABELS[order.status]}
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
