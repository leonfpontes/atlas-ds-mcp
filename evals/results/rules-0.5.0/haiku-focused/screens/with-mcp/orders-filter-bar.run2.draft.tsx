import { useMemo, useState } from "react"
import { CircleCheck, Package, Truck, RotateCcw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"

type Status = "paid" | "packing" | "shipped" | "refunded"

const STATUS_META: Record<Status, { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: typeof CircleCheck }> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: RotateCcw },
}

const ORDERS: { id: string; customer: string; date: string; status: Status; total: string }[] = [
  { id: "#1042", customer: "Maya Chen", date: "2025-03-03", status: "paid", total: "$84.00" },
  { id: "#1043", customer: "Liam Okafor", date: "2025-03-03", status: "packing", total: "$36.50" },
  { id: "#1044", customer: "Sofia Rossi", date: "2025-03-04", status: "shipped", total: "$128.20" },
  { id: "#1045", customer: "Noah Becker", date: "2025-03-04", status: "refunded", total: "$19.90" },
  { id: "#1046", customer: "Ava Lindqvist", date: "2025-03-05", status: "paid", total: "$57.75" },
  { id: "#1047", customer: "Ethan Moore", date: "2025-03-05", status: "packing", total: "$92.00" },
]

const STATUS_OPTIONS: { value: "all" | Status; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "packing", label: "Packing" },
  { value: "shipped", label: "Shipped" },
  { value: "refunded", label: "Refunded" },
]

export default function FernhillOrdersPage() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<"all" | Status>("all")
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
      <header>
        <h1 className="text-xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market</p>
      </header>

      <form
        role="search"
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="flex min-w-56 flex-1 flex-col gap-1.5">
          <label htmlFor="order-search" className="text-sm font-medium text-foreground">
            Search orders
          </label>
          <Input
            id="order-search"
            type="search"
            placeholder="Order number or customer"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className="flex w-44 flex-col gap-1.5">
          <label htmlFor="order-status" className="text-sm font-medium text-foreground">
            Status
          </label>
          <Select value={status} onValueChange={(value) => setStatus(value as "all" | Status)}>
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
          {visibleOrders.map((order) => {
            const meta = STATUS_META[order.status]
            const Icon = meta.icon
            return (
              <TableRow key={order.id}>
                <TableCell>{order.id}</TableCell>
                <TableCell>{order.customer}</TableCell>
                <TableCell>{order.date}</TableCell>
                <TableCell>
                  <Badge variant={meta.variant}>
                    <Icon aria-hidden="true" />
                    {meta.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{order.total}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </main>
  )
}
