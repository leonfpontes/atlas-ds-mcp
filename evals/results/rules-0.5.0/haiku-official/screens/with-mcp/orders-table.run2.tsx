import { useMemo, useState, type ReactNode } from "react"
import { CircleCheck, Package, Search, Truck, Undo2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded"

type Order = {
  id: string
  number: string
  customer: string
  items: string
  total: number
  status: OrderStatus
}

const ORDERS: Order[] = [
  { id: "1", number: "#1048", customer: "Maya Clarke", items: "Sourdough loaf, Oat milk (2)", total: 14.5, status: "packing" },
  { id: "2", number: "#1047", customer: "Tomás Reyes", items: "Free-range eggs (12), Butter", total: 18.9, status: "paid" },
  { id: "3", number: "#1046", customer: "Priya Nair", items: "Organic apples (1 kg), Honeycrisp pears", total: 9.75, status: "shipped" },
  { id: "4", number: "#1045", customer: "Liam O'Brien", items: "Cold brew concentrate, Dark chocolate bar", total: 22.4, status: "refunded" },
  { id: "5", number: "#1044", customer: "Hana Sato", items: "Mixed greens, Cherry tomatoes", total: 11.2, status: "paid" },
  { id: "6", number: "#1043", customer: "Daniel Okafor", items: "Ground coffee (500 g)", total: 16.0, status: "shipped" },
  { id: "7", number: "#1042", customer: "Elena Petrova", items: "Whole chicken, Lemons (4), Thyme", total: 31.6, status: "packing" },
  { id: "8", number: "#1041", customer: "Noah Williams", items: "Greek yogurt (2), Granola", total: 8.45, status: "paid" },
]

const STATUS_META: Record<OrderStatus, { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: ReactNode }> = {
  paid: { label: "Paid", variant: "success", icon: <CircleCheck /> },
  packing: { label: "Packing", variant: "warning", icon: <Package /> },
  shipped: { label: "Shipped", variant: "info", icon: <Truck /> },
  refunded: { label: "Refunded", variant: "destructive", icon: <Undo2 /> },
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export default function OrdersPage() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ORDERS
    return ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(q) || order.customer.toLowerCase().includes(q)
    )
  }, [query])

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market, today</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s orders</CardTitle>
          <CardDescription>
            {visibleOrders.length} of {ORDERS.length} orders shown
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex max-w-sm flex-col gap-2">
            <label htmlFor="order-search" className="text-sm font-medium text-foreground">
              Search orders
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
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

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                    No orders match “{query}”.
                  </TableCell>
                </TableRow>
              ) : (
                visibleOrders.map((order) => {
                  const meta = STATUS_META[order.status]
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.number}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="text-muted-foreground">{order.items}</TableCell>
                      <TableCell>
                        <Badge variant={meta.variant}>
                          {meta.icon}
                          {meta.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{currency.format(order.total)}</TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
