import { useEffect, useState } from "react"
import { CircleAlert, CircleCheck, Clock, Truck, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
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

const LOAD_DELAY_MS = 1500
const SKELETON_ROW_COUNT = 5

type OrderStatus = "paid" | "shipped" | "pending" | "refund"

type Order = {
  id: string
  customer: string
  date: string
  status: OrderStatus
  total: string
}

const ORDERS: Order[] = [
  { id: "#1048", customer: "Ada Okafor", date: "Dec 6, 2026", status: "shipped", total: "$126.40" },
  { id: "#1047", customer: "Tomas Reyes", date: "Dec 6, 2026", status: "paid", total: "$38.90" },
  { id: "#1046", customer: "Priya Natarajan", date: "Dec 5, 2026", status: "pending", total: "$212.00" },
  { id: "#1045", customer: "Lukas Brandt", date: "Dec 5, 2026", status: "refund", total: "$19.75" },
  { id: "#1044", customer: "Mei Lin Tan", date: "Dec 4, 2026", status: "paid", total: "$84.00" },
]

const STATUS_STYLES: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "info" | "outline" | "destructive"
    icon: LucideIcon
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  pending: { label: "Pending", variant: "outline", icon: Clock },
  refund: { label: "Refund due", variant: "destructive", icon: CircleAlert },
}

export default function LoadingOrdersScreen() {
  const [orders, setOrders] = useState<Order[] | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setOrders(ORDERS), LOAD_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  const loading = orders === null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Orders</CardTitle>
        <CardDescription>Fernhill Market, latest orders</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="region"
          aria-label="Fernhill Market orders"
          aria-busy={loading}
        >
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
              {loading
                ? Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
                    <TableRow key={`skeleton-${index}`}>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-36" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="ml-auto h-4 w-16" />
                      </TableCell>
                    </TableRow>
                  ))
                : orders.map((order) => {
                    const status = STATUS_STYLES[order.status]
                    const StatusIcon = status.icon
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>{order.date}</TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>
                            <StatusIcon aria-hidden="true" />
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {order.total}
                        </TableCell>
                      </TableRow>
                    )
                  })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
