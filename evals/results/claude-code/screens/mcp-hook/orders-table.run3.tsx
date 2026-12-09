import { useId, useMemo, useState, type ComponentProps } from "react"
import {
  CircleCheck,
  Package,
  RotateCcw,
  Search,
  Truck,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react"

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

type BadgeVariant = ComponentProps<typeof Badge>["variant"]

type OrderItem = {
  name: string
  quantity: number
}

type Order = {
  number: string
  customer: string
  items: OrderItem[]
  totalCents: number
  status: OrderStatus
}

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; variant: BadgeVariant; icon: LucideIcon }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: RotateCcw },
}

// Example data only, not measured figures.
const ORDERS: Order[] = [
  {
    number: "FM-10421",
    customer: "Alice Morgan",
    items: [
      { name: "Sourdough loaf", quantity: 2 },
      { name: "Oat milk 1 L", quantity: 3 },
    ],
    totalCents: 1485,
    status: "paid",
  },
  {
    number: "FM-10422",
    customer: "Ben Okafor",
    items: [
      { name: "Free-range eggs (12)", quantity: 1 },
      { name: "Seasonal apples 1 kg", quantity: 2 },
    ],
    totalCents: 1120,
    status: "packing",
  },
  {
    number: "FM-10423",
    customer: "Chloe Nakamura",
    items: [{ name: "Cold-pressed juice", quantity: 4 }],
    totalCents: 2360,
    status: "shipped",
  },
  {
    number: "FM-10424",
    customer: "Daniel Reyes",
    items: [
      { name: "Dark roast coffee 250 g", quantity: 1 },
      { name: "Almond butter", quantity: 1 },
    ],
    totalCents: 1995,
    status: "refunded",
  },
  {
    number: "FM-10425",
    customer: "Eva Lindqvist",
    items: [
      { name: "Tomatoes 500 g", quantity: 2 },
      { name: "Basil plant", quantity: 1 },
      { name: "Mozzarella 250 g", quantity: 2 },
    ],
    totalCents: 1640,
    status: "paid",
  },
  {
    number: "FM-10426",
    customer: "Farid Haddad",
    items: [{ name: "Wholegrain pasta 500 g", quantity: 5 }],
    totalCents: 875,
    status: "packing",
  },
]

const MONEY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function formatTotal(totalCents: number): string {
  return MONEY.format(totalCents / 100)
}

function formatItems(items: OrderItem[]): string {
  return items.map((item) => `${item.quantity} × ${item.name}`).join(", ")
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const config = STATUS_CONFIG[status]
  const Icon = config.icon

  return (
    <Badge variant={config.variant}>
      <Icon />
      {config.label}
    </Badge>
  )
}

export default function OrdersTablePage() {
  const searchId = useId()
  const [query, setQuery] = useState("")

  const visibleOrders = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (needle === "") return ORDERS

    return ORDERS.filter(
      (order) =>
        order.number.toLowerCase().includes(needle) ||
        order.customer.toLowerCase().includes(needle),
    )
  }, [query])

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
          <Badge variant="warning">
            <TriangleAlert />
            Example data
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">Fernhill Market · {today}</p>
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
            <label htmlFor={searchId} className="text-sm font-medium text-foreground">
              Search orders
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Order number or customer"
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
                    No orders match “{query.trim()}”.
                  </TableCell>
                </TableRow>
              ) : (
                visibleOrders.map((order) => (
                  <TableRow key={order.number}>
                    <TableCell className="font-medium">{order.number}</TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell className="whitespace-normal text-muted-foreground">
                      {formatItems(order.items)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatTotal(order.totalCents)}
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
