import { useMemo, useState } from "react"
import { Search, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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

type OrderStatus = "paid" | "packing" | "shipped" | "refunded"

type Order = {
  id: string
  customer: string
  date: string
  status: OrderStatus
  total: string
}

const STATUS_OPTIONS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "packing", label: "Packing" },
  { value: "shipped", label: "Shipped" },
  { value: "refunded", label: "Refunded" },
]

const STATUS_LABEL: Record<OrderStatus, string> = {
  paid: "Paid",
  packing: "Packing",
  shipped: "Shipped",
  refunded: "Refunded",
}

const STATUS_VARIANT: Record<OrderStatus, "default" | "secondary" | "outline"> = {
  paid: "default",
  packing: "secondary",
  shipped: "outline",
  refunded: "outline",
}

const ORDERS: Order[] = [
  { id: "FM-10482", customer: "Elena Ruiz", date: "2024-06-03", status: "paid", total: "€48.20" },
  { id: "FM-10483", customer: "Tom Okafor", date: "2024-06-03", status: "packing", total: "€112.75" },
  { id: "FM-10484", customer: "Priya Nair", date: "2024-06-02", status: "shipped", total: "€23.40" },
  { id: "FM-10485", customer: "Lukas Berger", date: "2024-06-02", status: "refunded", total: "€67.00" },
  { id: "FM-10486", customer: "Sofia Marin", date: "2024-06-01", status: "paid", total: "€35.90" },
  { id: "FM-10487", customer: "Daniel Kim", date: "2024-05-31", status: "shipped", total: "€89.15" },
  { id: "FM-10488", customer: "Amara Diallo", date: "2024-05-31", status: "packing", total: "€14.60" },
  { id: "FM-10489", customer: "Hannah Scott", date: "2024-05-30", status: "paid", total: "€52.30" },
]

export default function OrdersScreen() {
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

  function clearFilters() {
    setQuery("")
    setStatus("all")
    setDate("")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market</p>
      </header>

      <form
        role="search"
        className="flex items-end gap-3"
        onSubmit={(event) => event.preventDefault()}
      >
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
              onChange={(event) => setQuery(event.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex w-44 shrink-0 flex-col gap-1.5">
          <label htmlFor="order-status" className="text-sm font-medium text-foreground">
            Status
          </label>
          <Select
            value={status}
            onValueChange={(value) => setStatus(value as "all" | OrderStatus)}
          >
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

        <div className="flex w-44 shrink-0 flex-col gap-1.5">
          <label htmlFor="order-date" className="text-sm font-medium text-foreground">
            Order date
          </label>
          <Input
            id="order-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={clearFilters}
            className="shrink-0"
          >
            <X aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </form>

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
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.id}</TableCell>
                <TableCell>{order.customer}</TableCell>
                <TableCell>{order.date}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[order.status]}>
                    {STATUS_LABEL[order.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{order.total}</TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                No orders match these filters.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </main>
  )
}
