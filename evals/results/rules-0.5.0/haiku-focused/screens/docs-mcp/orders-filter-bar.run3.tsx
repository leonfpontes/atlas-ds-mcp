import { useMemo, useState } from "react"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded" | "cancelled"

type Order = {
  id: string
  customer: string
  date: string
  status: OrderStatus
  total: number
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  paid: "Paid",
  packing: "Packing",
  shipped: "Shipped",
  refunded: "Refunded",
  cancelled: "Cancelled",
}

const ORDERS: Order[] = [
  { id: "FM-1048", customer: "Eleanor Hart", date: "2025-06-02", status: "shipped", total: 84.5 },
  { id: "FM-1049", customer: "Marcus Lee", date: "2025-06-02", status: "packing", total: 32.0 },
  { id: "FM-1050", customer: "Priya Nair", date: "2025-06-03", status: "paid", total: 127.25 },
  { id: "FM-1051", customer: "Tomás Read", date: "2025-06-04", status: "refunded", total: 19.9 },
  { id: "FM-1052", customer: "Grace Okafor", date: "2025-06-04", status: "paid", total: 56.4 },
  { id: "FM-1053", customer: "Lukas Brandt", date: "2025-06-05", status: "cancelled", total: 41.0 },
  { id: "FM-1054", customer: "Aiko Tanaka", date: "2025-06-05", status: "packing", total: 210.75 },
  { id: "FM-1055", customer: "Samuel Ortiz", date: "2025-06-06", status: "shipped", total: 68.3 },
]

const ALL_STATUSES = "all"

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function OrdersScreen() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<string>(ALL_STATUSES)
  const [date, setDate] = useState("")

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ORDERS.filter((order) => {
      const matchesQuery =
        q === "" ||
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q)
      const matchesStatus = status === ALL_STATUSES || order.status === status
      const matchesDate = date === "" || order.date === date
      return matchesQuery && matchesStatus && matchesDate
    })
  }, [query, status, date])

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-6">
      <header>
        <h1 className="text-xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market</p>
      </header>

      <div className="flex flex-nowrap items-end gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <label htmlFor="order-search" className="text-xs font-medium text-muted-foreground">
            Search orders
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="order-search"
              type="search"
              placeholder="Order number or customer"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>

        <div className="flex w-44 shrink-0 flex-col gap-1.5">
          <label htmlFor="order-status" className="text-xs font-medium text-muted-foreground">
            Status
          </label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="order-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
              {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {STATUS_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex w-44 shrink-0 flex-col gap-1.5">
          <label htmlFor="order-date" className="text-xs font-medium text-muted-foreground">
            Order date
          </label>
          <Input
            id="order-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                  No orders match these filters.
                </TableCell>
              </TableRow>
            ) : (
              visibleOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.id}</TableCell>
                  <TableCell>{order.customer}</TableCell>
                  <TableCell>{order.date}</TableCell>
                  <TableCell>{STATUS_LABELS[order.status]}</TableCell>
                  <TableCell className="text-right">{currency.format(order.total)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </main>
  )
}
