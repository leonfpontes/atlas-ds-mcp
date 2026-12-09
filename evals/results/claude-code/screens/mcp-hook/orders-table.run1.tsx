import { useMemo, useState, type ComponentType } from "react"
import { CircleCheck, Package, RotateCcw, Truck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded"

type OrderItem = {
  name: string
  quantity: number
}

type Order = {
  id: string
  orderNumber: string
  customer: string
  items: OrderItem[]
  total: number
  status: OrderStatus
}

const TODAY_LABEL = "Monday 7 December 2026"

const ORDERS: Order[] = [
  {
    id: "ord-1",
    orderNumber: "FM-10421",
    customer: "Amelia Hart",
    items: [
      { name: "Sourdough loaf", quantity: 2 },
      { name: "Free-range eggs (12)", quantity: 1 },
    ],
    total: 18.5,
    status: "paid",
  },
  {
    id: "ord-2",
    orderNumber: "FM-10422",
    customer: "Tom Okafor",
    items: [
      { name: "Organic oat milk", quantity: 3 },
      { name: "Granola, honey", quantity: 1 },
    ],
    total: 27.4,
    status: "packing",
  },
  {
    id: "ord-3",
    orderNumber: "FM-10423",
    customer: "Priya Raman",
    items: [{ name: "Seasonal fruit box", quantity: 1 }],
    total: 32.0,
    status: "shipped",
  },
  {
    id: "ord-4",
    orderNumber: "FM-10424",
    customer: "Lucas Moreau",
    items: [
      { name: "Cold-pressed juice", quantity: 4 },
      { name: "Dark chocolate bar", quantity: 2 },
    ],
    total: 46.9,
    status: "refunded",
  },
  {
    id: "ord-5",
    orderNumber: "FM-10425",
    customer: "Hannah Lindqvist",
    items: [
      { name: "Cheddar, aged 12 months", quantity: 1 },
      { name: "Water crackers", quantity: 2 },
    ],
    total: 21.75,
    status: "paid",
  },
  {
    id: "ord-6",
    orderNumber: "FM-10426",
    customer: "Diego Ramírez",
    items: [{ name: "Coffee beans, 1 kg", quantity: 2 }],
    total: 41.0,
    status: "packing",
  },
  {
    id: "ord-7",
    orderNumber: "FM-10427",
    customer: "Grace Whitfield",
    items: [
      { name: "Heirloom tomatoes", quantity: 3 },
      { name: "Basil, potted", quantity: 1 },
    ],
    total: 15.9,
    status: "shipped",
  },
]

const STATUS_BADGE: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive"
    icon: ComponentType<{ className?: string }>
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: RotateCcw },
}

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
})

function formatItems(items: OrderItem[]): string {
  return items.map((item) => `${item.quantity} × ${item.name}`).join(", ")
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, variant, icon: Icon } = STATUS_BADGE[status]
  return (
    <Badge variant={variant}>
      <Icon className="size-3.5" />
      {label}
    </Badge>
  )
}

export default function OrdersTablePage() {
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (needle === "") return ORDERS
    return ORDERS.filter(
      (order) =>
        order.orderNumber.toLowerCase().includes(needle) ||
        order.customer.toLowerCase().includes(needle)
    )
  }, [query])

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          Fernhill Market · {TODAY_LABEL}
          <Badge variant="warning">Example data</Badge>
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s orders</CardTitle>
          <CardDescription>
            {visibleOrders.length} of {ORDERS.length} orders shown
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="order-search"
              className="text-sm font-medium text-foreground"
            >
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
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground"
                  >
                    No orders match “{query.trim()}”.
                  </TableCell>
                </TableRow>
              ) : (
                visibleOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatItems(order.items)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currency.format(order.total)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
