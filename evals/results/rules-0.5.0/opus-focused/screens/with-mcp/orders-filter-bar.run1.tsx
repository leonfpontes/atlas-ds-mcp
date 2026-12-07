import { useMemo, useState } from "react"
import { CircleCheck, Clock, Search, Truck, X, CircleX } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell, TableCaption } from "@/components/ui/table"

type Status = "paid" | "pending" | "shipped" | "cancelled"

type Order = {
  id: string
  customer: string
  date: string
  status: Status
  total: number
}

const ORDERS: Order[] = [
  { id: "#1042", customer: "Maya Okafor", date: "2025-03-14", status: "paid", total: 84 },
  { id: "#1043", customer: "Tomás Rivera", date: "2025-03-14", status: "pending", total: 22.5 },
  { id: "#1044", customer: "Hannah Lee", date: "2025-03-15", status: "shipped", total: 131.2 },
  { id: "#1045", customer: "Oliver Brandt", date: "2025-03-15", status: "cancelled", total: 47.9 },
  { id: "#1046", customer: "Priya Nair", date: "2025-03-16", status: "paid", total: 65 },
  { id: "#1047", customer: "Samuel Greene", date: "2025-03-16", status: "shipped", total: 18.75 },
]

const STATUS_META: Record<Status, { label: string; variant: "success" | "warning" | "info" | "destructive"; Icon: typeof CircleCheck }> = {
  paid: { label: "Paid", variant: "success", Icon: CircleCheck },
  pending: { label: "Pending", variant: "warning", Icon: Clock },
  shipped: { label: "Shipped", variant: "info", Icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", Icon: CircleX },
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })

export default function FernhillOrdersPage() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<"all" | Status>("all")
  const [date, setDate] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ORDERS.filter((o) => {
      if (q && !o.id.toLowerCase().includes(q) && !o.customer.toLowerCase().includes(q)) return false
      if (status !== "all" && o.status !== status) return false
      if (date && o.date !== date) return false
      return true
    })
  }, [query, status, date])

  const hasFilters = query !== "" || status !== "all" || date !== ""

  function clearFilters() {
    setQuery("")
    setStatus("all")
    setDate("")
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold text-foreground">Orders</h1>

      <form
        role="search"
        aria-label="Filter orders"
        className="flex flex-wrap items-end gap-3 md:flex-nowrap"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex min-w-48 flex-1 flex-col gap-1.5">
          <label htmlFor="order-search" className="text-sm font-medium text-foreground">
            Search
          </label>
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="order-search"
              type="search"
              placeholder="Order number or customer"
              className="pl-9"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex w-40 flex-col gap-1.5">
          <label htmlFor="order-status" className="text-sm font-medium text-foreground">
            Status
          </label>
          <Select value={status} onValueChange={(v) => setStatus(v as "all" | Status)}>
            <SelectTrigger id="order-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex w-44 flex-col gap-1.5">
          <label htmlFor="order-date" className="text-sm font-medium text-foreground">
            Order date
          </label>
          <Input id="order-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        {hasFilters && (
          <Button type="button" variant="ghost" onClick={clearFilters}>
            <X aria-hidden />
            Clear filters
          </Button>
        )}
      </form>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {filtered.length} of {ORDERS.length} orders
      </p>

      <Table>
        <TableCaption className="sr-only">Fernhill Market orders</TableCaption>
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
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                No orders match these filters.
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((o) => {
              const meta = STATUS_META[o.status]
              return (
                <TableRow key={o.id}>
                  <TableCell className="font-medium">{o.id}</TableCell>
                  <TableCell>{o.customer}</TableCell>
                  <TableCell>{dateFormat.format(new Date(`${o.date}T00:00:00`))}</TableCell>
                  <TableCell>
                    <Badge variant={meta.variant}>
                      <meta.Icon aria-hidden />
                      {meta.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{money.format(o.total)}</TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </main>
  )
}
