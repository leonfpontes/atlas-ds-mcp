import { useEffect, useState } from "react"
import {
  CircleCheck,
  CircleX,
  Clock,
  RefreshCw,
  Truck,
  TriangleAlert,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type OrderStatus = "paid" | "packing" | "shipped" | "cancelled"

type Order = {
  id: string
  customer: string
  date: string
  status: OrderStatus
  items: number
  total: number
}

const STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive"
    icon: typeof CircleCheck
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Clock },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

const ORDERS: Order[] = [
  {
    id: "#1048",
    customer: "Amara Okafor",
    date: "14 May 2025",
    status: "shipped",
    items: 3,
    total: 84.0,
  },
  {
    id: "#1047",
    customer: "Lucas Brandt",
    date: "14 May 2025",
    status: "packing",
    items: 1,
    total: 23.5,
  },
  {
    id: "#1046",
    customer: "Priya Raman",
    date: "13 May 2025",
    status: "paid",
    items: 5,
    total: 152.75,
  },
  {
    id: "#1045",
    customer: "Tomás Herrera",
    date: "13 May 2025",
    status: "cancelled",
    items: 2,
    total: 41.2,
  },
  {
    id: "#1044",
    customer: "Mei Lin Tan",
    date: "12 May 2025",
    status: "paid",
    items: 4,
    total: 67.9,
  },
  {
    id: "#1043",
    customer: "Elif Yıldız",
    date: "12 May 2025",
    status: "shipped",
    items: 2,
    total: 36.0,
  },
]

const SKELETON_ROWS = [0, 1, 2, 3, 4, 5]
const LOAD_DELAY_MS = 1200

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function fetchOrders(): Promise<Order[]> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(ORDERS), LOAD_DELAY_MS)
  })
}

export default function FernhillOrdersScreen() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    fetchOrders().then((data) => {
      if (active) setOrders(data)
    })
    return () => {
      active = false
    }
  }, [reloadKey])

  const isLoading = orders === null

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>
            Fernhill Market · Last 30 days
          </CardDescription>
          <CardAction>
            <Button
              variant="outline"
              onClick={() => {
                setOrders(null)
                setReloadKey((key) => key + 1)
              }}
              disabled={isLoading}
            >
              <RefreshCw />
              Refresh orders
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div>
            <Badge variant="warning">
              <TriangleAlert />
              Example data
            </Badge>
          </div>

          {isLoading ? (
            <div
              role="region"
              aria-label="Orders"
              aria-busy="true"
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SKELETON_ROWS.map((row) => (
                    <TableRow key={row}>
                      <TableCell>
                        <Skeleton className="h-4 w-14" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-20" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="ml-auto h-4 w-8" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="ml-auto h-4 w-16" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const status = STATUS_CONFIG[order.status]
                  const StatusIcon = status.icon
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>{order.date}</TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          <StatusIcon />
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{order.items}</TableCell>
                      <TableCell className="text-right">
                        {currency.format(order.total)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
