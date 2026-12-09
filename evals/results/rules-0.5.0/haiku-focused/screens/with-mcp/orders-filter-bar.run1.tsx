import { useMemo, useState } from "react"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

type OrderStatus = "paid" | "packing" | "shipped" | "delivered" | "cancelled"

type Order = {
  id: string
  customer: string
  date: string
  total: string
  status: OrderStatus
}

const STATUS_OPTIONS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "packing", label: "Packing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

const STATUS_LABEL: Record<OrderStatus, string> = {
  paid: "Paid",
  packing: "Packing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

const ORDERS: Order[] = [
  { id: "FM-1042", customer: "Lena Hoffmann", date: "2025-03-03", total: "€48.20", status: "paid" },
  { id: "FM-1043", customer: "Tomás Read", date: "2025-03-03", total: "€112.75", status: "packing" },
  { id: "FM-1044", customer: "Priya Nair", date: "2025-03-04", total: "€23.90", status: "shipped" },
  { id: "FM-1045", customer: "Owen Clarke", date: "2025-03-04", total: "€67.00", status: "delivered" },
  { id: "FM-1046", customer: "Sara Lindqvist", date: "2025-03-05", total: "€15.40", status: "cancelled" },
  { id: "FM-1047", customer: "Marco Rossi", date: "2025-03-05", total: "€89.10", status: "paid" },
]

export default function OrdersPage() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<"all" | OrderStatus>("all")
  const [date, setDate] = useState("")

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ORDERS.filter((order) => {
      const matchesQuery =
        q === "" || order.id.toLowerCase().includes(q) || order.customer.toLowerCase().includes(q)
      const matchesStatus = status === "all" || order.status === status
      const matchesDate = date === "" || order.date === date
      return matchesQuery && matchesStatus && matchesDate
    })
  }, [query, status, date])

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold text-foreground">Orders</h1>

      <div className="flex flex-wrap items-end gap-3 sm:flex-nowrap">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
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
              placeholder="Order number or customer"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex w-full flex-col gap-1.5 sm:w-44">
          <label htmlFor="order-status" className="text-sm font-medium text-foreground">
            Status
          </label>
          <Select value={status} onValueChange={(value) => setStatus(value as "all" | OrderStatus)}>
            <SelectTrigger id="order-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex w-full flex-col gap-1.5 sm:w-44">
          <label htmlFor="order-date" className="text-sm font-medium text-foreground">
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
          {visibleOrders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-medium">{order.id}</TableCell>
              <TableCell>{order.customer}</TableCell>
              <TableCell>{order.date}</TableCell>
              <TableCell>
                <Badge variant="outline">{STATUS_LABEL[order.status]}</Badge>
              </TableCell>
              <TableCell className="text-right">{order.total}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </main>
  )
}
