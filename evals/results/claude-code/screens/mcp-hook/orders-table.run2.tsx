import { useId, useMemo, useState } from "react"
import { CircleCheck, Package, RefreshCw, Search, Truck, Undo2, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded"

type Order = {
  id: string
  number: string
  customer: string
  items: string[]
  totalCents: number
  status: OrderStatus
}

const TODAY_LABEL = "Monday, 7 December 2026"

const ORDERS: Order[] = [
  {
    id: "ord-1",
    number: "FM-20417",
    customer: "Ada Okafor",
    items: ["Sourdough loaf", "Salted butter 250 g"],
    totalCents: 1480,
    status: "paid",
  },
  {
    id: "ord-2",
    number: "FM-20418",
    customer: "Tomás Rivera",
    items: ["Organic oat milk 1 L", "Free-range eggs (12)", "Bananas"],
    totalCents: 3265,
    status: "packing",
  },
  {
    id: "ord-3",
    number: "FM-20419",
    customer: "Priya Natarajan",
    items: ["Cold-pressed olive oil 500 ml"],
    totalCents: 2199,
    status: "shipped",
  },
  {
    id: "ord-4",
    number: "FM-20420",
    customer: "Liam Brennan",
    items: ["Ground coffee 1 kg", "Oat biscuits"],
    totalCents: 2890,
    status: "refunded",
  },
  {
    id: "ord-5",
    number: "FM-20421",
    customer: "Mei Lin Zhou",
    items: ["Greek yogurt 500 g", "Blueberries 250 g", "Granola"],
    totalCents: 1675,
    status: "packing",
  },
  {
    id: "ord-6",
    number: "FM-20422",
    customer: "Jonas Keller",
    items: ["Wine box (6)", "Dark chocolate bar"],
    totalCents: 6840,
    status: "paid",
  },
  {
    id: "ord-7",
    number: "FM-20423",
    customer: "Grace Mensah",
    items: ["Vegetable box (medium)"],
    totalCents: 4525,
    status: "shipped",
  },
]

const STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive"
    icon: typeof CircleCheck
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: Undo2 },
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export default function OrdersTable() {
  const searchId = useId()
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (needle === "") return ORDERS
    return ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(needle) ||
        order.customer.toLowerCase().includes(needle)
    )
  }, [query])

  const handleRefresh = () => {
    toast.success(`Orders refreshed: ${ORDERS.length} orders today`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market · {TODAY_LABEL}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s orders</CardTitle>
          <CardDescription>
            {visibleOrders.length} of {ORDERS.length} orders shown
          </CardDescription>
          <CardAction>
            <Button variant="outline" onClick={handleRefresh}>
              <RefreshCw />
              Refresh orders
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor={searchId} className="text-sm font-medium text-foreground">
              Search orders
            </label>
            <div className="relative max-w-sm">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id={searchId}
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
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                    No orders match &ldquo;{query.trim()}&rdquo;.
                  </TableCell>
                </TableRow>
              ) : (
                visibleOrders.map((order) => {
                  const status = STATUS_CONFIG[order.status]
                  const StatusIcon = status.icon
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.number}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="text-muted-foreground">{order.items.join(", ")}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {currency.format(order.totalCents / 100)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          <StatusIcon />
                          {status.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="warning">
              <TriangleAlert />
              Example data
            </Badge>
            <span>These orders are sample records, not live sales.</span>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
