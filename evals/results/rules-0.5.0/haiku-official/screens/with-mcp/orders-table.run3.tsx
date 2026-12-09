import { useMemo, useState, type ReactNode } from "react"
import { CircleCheck, Package, Truck, Undo2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded"

type Order = {
  id: string
  number: string
  customer: string
  items: string[]
  total: number
  status: OrderStatus
}

const ORDERS: Order[] = [
  { id: "1", number: "#1048", customer: "Maya Okafor", items: ["Sourdough loaf", "Oat milk 1L"], total: 14.5, status: "paid" },
  { id: "2", number: "#1047", customer: "Tom Reilly", items: ["Free-range eggs (12)", "Butter 250g", "Whole milk 2L"], total: 27.8, status: "packing" },
  { id: "3", number: "#1046", customer: "Priya Shah", items: ["Olive oil 500ml"], total: 11.2, status: "shipped" },
  { id: "4", number: "#1045", customer: "Daniel Brooks", items: ["Apple box (6)", "Honey 340g"], total: 19.9, status: "refunded" },
  { id: "5", number: "#1044", customer: "Lena Fischer", items: ["Coffee beans 1kg", "Oat milk 1L", "Dark chocolate 100g"], total: 42.35, status: "paid" },
  { id: "6", number: "#1043", customer: "Kwame Mensah", items: ["Tomatoes 1kg", "Basil pot"], total: 9.75, status: "packing" },
]

const STATUS_BADGE: Record<OrderStatus, { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: ReactNode }> = {
  paid: { label: "Paid", variant: "success", icon: <CircleCheck className="size-3" aria-hidden="true" /> },
  packing: { label: "Packing", variant: "warning", icon: <Package className="size-3" aria-hidden="true" /> },
  shipped: { label: "Shipped", variant: "info", icon: <Truck className="size-3" aria-hidden="true" /> },
  refunded: { label: "Refunded", variant: "destructive", icon: <Undo2 className="size-3" aria-hidden="true" /> },
}

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })

export default function OrdersPage() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ORDERS
    return ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q)
    )
  }, [query])

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Orders</h1>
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
          <div className="flex flex-col gap-2">
            <label htmlFor="order-search" className="text-sm font-medium">
              Search orders
            </label>
            <Input
              id="order-search"
              type="search"
              placeholder="Order number or customer"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="max-w-sm"
            />
          </div>

          <Table>
            <TableCaption>Orders placed today, newest first.</TableCaption>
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
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No orders match “{query}”.
                  </TableCell>
                </TableRow>
              ) : (
                visibleOrders.map((order) => {
                  const status = STATUS_BADGE[order.status]
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.number}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="text-muted-foreground">{order.items.join(", ")}</TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          {status.icon}
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{money.format(order.total)}</TableCell>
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
