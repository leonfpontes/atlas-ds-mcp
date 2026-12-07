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

type OrderStatus = "pending" | "packed" | "shipped" | "delivered" | "cancelled"

type Order = {
  id: string
  customer: string
  status: OrderStatus
  date: string // YYYY-MM-DD
  total: number
}

const ORDERS: Order[] = [
  { id: "FM-10421", customer: "Alice Morgan", status: "pending", date: "2025-06-02", total: 48.5 },
  { id: "FM-10422", customer: "Ben Carter", status: "packed", date: "2025-06-02", total: 112.0 },
  { id: "FM-10423", customer: "Chloe Nguyen", status: "shipped", date: "2025-06-01", total: 23.75 },
  { id: "FM-10424", customer: "Daniel Okafor", status: "delivered", date: "2025-05-30", total: 67.2 },
  { id: "FM-10425", customer: "Emma Lindqvist", status: "cancelled", date: "2025-05-29", total: 19.99 },
  { id: "FM-10426", customer: "Farid Haddad", status: "pending", date: "2025-06-03", total: 85.4 },
  { id: "FM-10427", customer: "Grace Kim", status: "shipped", date: "2025-06-01", total: 34.6 },
  { id: "FM-10428", customer: "Hugo Martín", status: "delivered", date: "2025-05-28", total: 150.0 },
]

const STATUS_OPTIONS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  packed: "bg-sky-100 text-sky-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-zinc-200 text-zinc-700",
}

export default function FernhillOrdersScreen() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<"all" | OrderStatus>("all")
  const [date, setDate] = useState("")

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

  const hasActiveFilters = query !== "" || status !== "all" || date !== ""

  const clearFilters = () => {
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

      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order or customer"
            aria-label="Search orders"
            className="pl-8"
          />
        </div>

        <Select
          value={status}
          onValueChange={(value) => setStatus(value as "all" | OrderStatus)}
        >
          <SelectTrigger className="w-40" aria-label="Filter by status">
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
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Filter by order date"
          className="w-44"
        />

        {hasActiveFilters && (
          <Button variant="ghost" size="icon" onClick={clearFilters} aria-label="Clear filters">
            <X className="size-4" />
          </Button>
        )}
      </div>

      <ul className="divide-y rounded-lg border">
        {filteredOrders.length === 0 && (
          <li className="p-6 text-center text-sm text-muted-foreground">
            No orders match these filters.
          </li>
        )}
        {filteredOrders.map((order) => (
          <li key={order.id} className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="font-medium">{order.id}</p>
              <p className="truncate text-sm text-muted-foreground">{order.customer}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">{order.date}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[order.status]}`}
              >
                {order.status}
              </span>
              <span className="w-20 text-right font-medium tabular-nums">
                ${order.total.toFixed(2)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
