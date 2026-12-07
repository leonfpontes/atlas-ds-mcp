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

type Order = {
  id: string
  orderNumber: string
  customer: string
  items: string[]
  totalCents: number
  status: OrderStatus
}

const TODAYS_ORDERS: Order[] = [
  {
    id: "ord_1",
    orderNumber: "FM-10421",
    customer: "Eleanor Hart",
    items: ["Sourdough loaf", "Wild garlic pesto", "Free-range eggs (6)"],
    totalCents: 1845,
    status: "packing",
  },
  {
    id: "ord_2",
    orderNumber: "FM-10422",
    customer: "Marcus Lind",
    items: ["Organic whole milk (2L)", "Oat flapjacks"],
    totalCents: 960,
    status: "paid",
  },
  {
    id: "ord_3",
    orderNumber: "FM-10423",
    customer: "Priya Desai",
    items: ["Heirloom tomatoes (1kg)", "Basil plant", "Extra virgin olive oil"],
    totalCents: 3210,
    status: "shipped",
  },
  {
    id: "ord_4",
    orderNumber: "FM-10424",
    customer: "Tom Auerbach",
    items: ["Cheddar, aged 18 months", "Rye crackers"],
    totalCents: 1275,
    status: "refunded",
  },
  {
    id: "ord_5",
    orderNumber: "FM-10425",
    customer: "Rosa Villanueva",
    items: ["Seasonal fruit box", "Greek yoghurt (1kg)"],
    totalCents: 2480,
    status: "paid",
  },
  {
    id: "ord_6",
    orderNumber: "FM-10426",
    customer: "Jonah Brooks",
    items: ["Dry-aged beef mince", "Sweet potatoes (2kg)", "Charcoal briquettes"],
    totalCents: 4120,
    status: "packing",
  },
  {
    id: "ord_7",
    orderNumber: "FM-10427",
    customer: "Aiko Tanaka",
    items: ["Matcha powder (100g)", "Oat milk (1L)"],
    totalCents: 1690,
    status: "shipped",
  },
  {
    id: "ord_8",
    orderNumber: "FM-10428",
    customer: "Samuel Okafor",
    items: ["Coffee beans, single origin (500g)"],
    totalCents: 1450,
    status: "paid",
  },
]

const STATUS_LABELS: Record<OrderStatus, string> = {
  paid: "Paid",
  packing: "Packing",
  shipped: "Shipped",
  refunded: "Refunded",
}

const STATUS_VARIANTS: Record<
  OrderStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  paid: "default",
  packing: "secondary",
  shipped: "outline",
  refunded: "destructive",
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function OrdersPage() {
  const [query, setQuery] = useState("")

  const filteredOrders = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return TODAYS_ORDERS

    return TODAYS_ORDERS.filter((order) => {
      return (
        order.orderNumber.toLowerCase().includes(term) ||
        order.customer.toLowerCase().includes(term) ||
        order.items.some((item) => item.toLowerCase().includes(term))
      )
    })
  }, [query])

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Today&apos;s orders</h1>
        <p className="text-sm text-muted-foreground">
          {filteredOrders.length} of {TODAYS_ORDERS.length} orders shown
        </p>
      </header>

      <div className="relative max-w-sm">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by order, customer or item"
          aria-label="Search orders"
          className="pl-9"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">Order</TableHead>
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
                  No orders match &quot;{query}&quot;.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.orderNumber}</TableCell>
                  <TableCell>{order.customer}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {order.items.join(", ")}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {currency.format(order.totalCents / 100)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANTS[order.status]}>
                      {STATUS_LABELS[order.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </main>
  )
}
