import { useMemo, useState } from "react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded"

type Order = {
  id: string
  customer: string
  date: string // YYYY-MM-DD
  status: OrderStatus
  total: string
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  paid: "Paid",
  packing: "Packing",
  shipped: "Shipped",
  refunded: "Refunded",
}

const ORDERS: Order[] = [
  { id: "FM-1048", customer: "Eleanor Hart", date: "2025-06-02", status: "shipped", total: "$84.00" },
  { id: "FM-1047", customer: "Marcus Lee", date: "2025-06-02", status: "packing", total: "$23.50" },
  { id: "FM-1046", customer: "Priya Nair", date: "2025-06-01", status: "paid", total: "$142.90" },
  { id: "FM-1045", customer: "Tomas Ruiz", date: "2025-05-31", status: "refunded", total: "$37.20" },
  { id: "FM-1044", customer: "Ada Okafor", date: "2025-05-31", status: "shipped", total: "$56.75" },
  { id: "FM-1043", customer: "Jonas Berg", date: "2025-05-30", status: "paid", total: "$198.00" },
  { id: "FM-1042", customer: "Lena Fischer", date: "2025-05-29", status: "packing", total: "$12.40" },
]

const ALL_STATUSES = "all"

export default function OrdersScreen() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<string>(ALL_STATUSES)
  const [date, setDate] = useState("")

  const hasFilters = query !== "" || status !== ALL_STATUSES || date !== ""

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

  function clearFilters() {
    setQuery("")
    setStatus(ALL_STATUSES)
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
        aria-label="Filter orders"
        className="flex flex-row items-end gap-3"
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

        <div className="flex w-44 flex-col gap-1.5">
          <label htmlFor="order-status" className="text-sm font-medium text-foreground">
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

        <div className="flex w-44 flex-col gap-1.5">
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

        <Button
          type="button"
          variant="ghost"
          onClick={clearFilters}
          disabled={!hasFilters}
          className="shrink-0"
        >
          <X aria-hidden="true" />
          Clear filters
        </Button>
      </form>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {visibleOrders.length} of {ORDERS.length} orders
      </p>

      <div className="rounded-md border">
        <Table>
          <TableHeader className="bg-muted">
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
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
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
                  <TableCell className="text-right">{order.total}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </main>
  )
}
