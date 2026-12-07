import { useMemo, useState } from "react"
import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled"

type Order = {
  id: string
  customer: string
  status: OrderStatus
  date: string
  total: number
}

const STATUS_OPTIONS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

const ORDERS: Order[] = [
  { id: "FM-1042", customer: "Alice Morgan", status: "delivered", date: "2025-03-02", total: 84.5 },
  { id: "FM-1043", customer: "Ben Okafor", status: "shipped", date: "2025-03-03", total: 32.0 },
  { id: "FM-1044", customer: "Chloe Dubois", status: "pending", date: "2025-03-03", total: 115.75 },
  { id: "FM-1045", customer: "Daniel Park", status: "paid", date: "2025-03-04", total: 58.2 },
  { id: "FM-1046", customer: "Elena Rossi", status: "cancelled", date: "2025-03-05", total: 19.99 },
  { id: "FM-1047", customer: "Farid Haddad", status: "delivered", date: "2025-03-05", total: 102.4 },
  { id: "FM-1048", customer: "Grace Lin", status: "paid", date: "2025-03-06", total: 47.3 },
]

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-sky-100 text-sky-800",
  shipped: "bg-violet-100 text-violet-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-zinc-200 text-zinc-700",
}

export default function OrdersScreen() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<"all" | OrderStatus>("all")
  const [date, setDate] = useState("")

  const hasFilters = query !== "" || status !== "all" || date !== ""

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ORDERS.filter((order) => {
      const matchesQuery =
        q === "" ||
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q)
      const matchesStatus = status === "all" || order.status === status
      const matchesDate = date === "" || order.date === date
      return matchesQuery && matchesStatus && matchesDate
    })
  }, [query, status, date])

  function resetFilters() {
    setQuery("")
    setStatus("all")
    setDate("")
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Fernhill Market · {filteredOrders.length} of {ORDERS.length} orders
        </p>
      </header>

      <div className="flex flex-nowrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search orders"
            placeholder="Search order or customer"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 pl-8"
          />
        </div>

        <Select
          value={status}
          onValueChange={(value) => setStatus(value as "all" | OrderStatus)}
        >
          <SelectTrigger aria-label="Filter by status" size="sm" className="w-40 shrink-0">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="date"
          aria-label="Filter by date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="h-9 w-40 shrink-0"
        />

        <Button
          variant="ghost"
          size="sm"
          onClick={resetFilters}
          disabled={!hasFilters}
          className="h-9 shrink-0 px-2"
          aria-label="Clear filters"
        >
          <X className="size-4" />
          <span className="sr-only sm:not-sr-only sm:ml-1">Clear</span>
        </Button>
      </div>

      <ul className="divide-y rounded-md border bg-background">
        {filteredOrders.length === 0 && (
          <li className="p-6 text-center text-sm text-muted-foreground">
            No orders match these filters.
          </li>
        )}
        {filteredOrders.map((order) => (
          <li key={order.id} className="flex items-center justify-between gap-4 p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {order.id} · {order.customer}
              </p>
              <p className="text-xs text-muted-foreground">{order.date}</p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[order.status]}`}
              >
                {order.status}
              </span>
              <span className="w-20 text-right text-sm font-medium tabular-nums">
                ${order.total.toFixed(2)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
