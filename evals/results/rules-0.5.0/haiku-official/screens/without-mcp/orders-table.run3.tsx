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
  number: string
  customer: string
  items: string[]
  total: number
  status: OrderStatus
}

const TODAY_LABEL = "Today"

const ORDERS: Order[] = [
  {
    id: "1",
    number: "FM-10421",
    customer: "Eleanor Hughes",
    items: ["Sourdough loaf", "Cultured butter", "Wild garlic pesto"],
    total: 24.5,
    status: "packing",
  },
  {
    id: "2",
    number: "FM-10422",
    customer: "Marcus Oyelaran",
    items: ["Organic eggs (12)", "Oat milk"],
    total: 11.8,
    status: "paid",
  },
  {
    id: "3",
    number: "FM-10423",
    customer: "Priya Natarajan",
    items: ["Heirloom tomatoes", "Basil", "Extra virgin olive oil"],
    total: 38.2,
    status: "shipped",
  },
  {
    id: "4",
    number: "FM-10424",
    customer: "Tomasz Kowalski",
    items: ["Cold brew coffee beans", "Dark chocolate bar"],
    total: 19.9,
    status: "refunded",
  },
  {
    id: "5",
    number: "FM-10425",
    customer: "Sofia Lindqvist",
    items: ["Seasonal fruit box", "Greek yoghurt"],
    total: 32.0,
    status: "paid",
  },
  {
    id: "6",
    number: "FM-10426",
    customer: "Daniel Okafor",
    items: ["Free-range chicken thighs", "New potatoes", "Lemons"],
    total: 46.75,
    status: "packing",
  },
  {
    id: "7",
    number: "FM-10427",
    customer: "Hannah Brooks",
    items: ["Rye crispbread", "Smoked salmon"],
    total: 17.4,
    status: "shipped",
  },
  {
    id: "8",
    number: "FM-10428",
    customer: "Liam Fitzgerald",
    items: ["Craft lager (6 pack)", "Salted crisps"],
    total: 22.6,
    status: "paid",
  },
]

const STATUS_STYLES: Record<OrderStatus, { label: string; className: string }> = {
  paid: {
    label: "Paid",
    className: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300",
  },
  packing: {
    label: "Packing",
    className: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  },
  shipped: {
    label: "Shipped",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  },
  refunded: {
    label: "Refunded",
    className: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
  },
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function OrdersPage() {
  const [query, setQuery] = useState("")

  const filteredOrders = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return ORDERS

    return ORDERS.filter((order) => {
      return (
        order.number.toLowerCase().includes(term) ||
        order.customer.toLowerCase().includes(term) ||
        order.items.some((item) => item.toLowerCase().includes(term))
      )
    })
  }, [query])

  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Orders
        </h1>
        <p className="text-sm text-muted-foreground">
          {TODAY_LABEL} · {filteredOrders.length} of {ORDERS.length} orders
        </p>
      </header>

      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by order number, customer or item"
          aria-label="Search orders"
          className="pl-9"
        />
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[140px]">Order</TableHead>
              <TableHead className="w-[200px]">Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead className="w-[120px] text-right">Total</TableHead>
              <TableHead className="w-[130px]">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  No orders match “{query.trim()}”.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => {
                const status = STATUS_STYLES[order.status]
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-foreground">
                      {order.number}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {order.customer}
                    </TableCell>
                    <TableCell className="max-w-[360px] truncate text-muted-foreground">
                      {order.items.join(", ")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-foreground">
                      {currency.format(order.total)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={status.className}>
                        {status.label}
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
