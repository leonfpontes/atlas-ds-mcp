import { useEffect, useState, type ReactNode } from "react"
import { CircleCheck, CircleX, Clock, Truck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
  placedOn: string
  items: number
  status: OrderStatus
  total: string
}

const LOAD_DELAY_MS = 1500

const SKELETON_ROW_COUNT = 5

const ORDERS: Order[] = [
  { id: "#1042", customer: "Maya Okafor", placedOn: "Dec 3, 2026", items: 3, status: "paid", total: "$84.00" },
  { id: "#1041", customer: "Liam Brennan", placedOn: "Dec 3, 2026", items: 1, status: "packing", total: "$23.50" },
  { id: "#1040", customer: "Sofia Marin", placedOn: "Dec 2, 2026", items: 5, status: "shipped", total: "$162.75" },
  { id: "#1039", customer: "Owen Tessier", placedOn: "Dec 2, 2026", items: 2, status: "cancelled", total: "$41.00" },
  { id: "#1038", customer: "Priya Raman", placedOn: "Dec 1, 2026", items: 4, status: "paid", total: "$118.20" },
]

const STATUS_BADGE: Record<OrderStatus, { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: ReactNode }> = {
  paid: { label: "Paid", variant: "success", icon: <CircleCheck aria-hidden="true" /> },
  packing: { label: "Packing", variant: "warning", icon: <Clock aria-hidden="true" /> },
  shipped: { label: "Shipped", variant: "info", icon: <Truck aria-hidden="true" /> },
  cancelled: { label: "Cancelled", variant: "destructive", icon: <CircleX aria-hidden="true" /> },
}

export default function LoadingOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOrders(ORDERS)
    }, LOAD_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [])

  const isLoading = orders === null

  return (
    <div className="mx-auto w-full max-w-4xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Fernhill Market, most recent first</CardDescription>
        </CardHeader>
        <CardContent>
          <div role="region" aria-label="Fernhill Market orders" aria-busy={isLoading}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Placed</TableHead>
                  <TableHead className="text-right">Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading
                  ? Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
                      <TableRow key={`skeleton-${index}`}>
                        <TableCell>
                          <Skeleton className="h-4 w-16" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-32" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-24" />
                        </TableCell>
                        <TableCell className="text-right">
                          <Skeleton className="ml-auto h-4 w-8" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-5 w-20" />
                        </TableCell>
                        <TableCell className="text-right">
                          <Skeleton className="ml-auto h-4 w-16" />
                        </TableCell>
                      </TableRow>
                    ))
                  : orders.map((order) => {
                      const status = STATUS_BADGE[order.status]
                      return (
                        <TableRow key={order.id}>
                          <TableCell>{order.id}</TableCell>
                          <TableCell>{order.customer}</TableCell>
                          <TableCell>{order.placedOn}</TableCell>
                          <TableCell className="text-right">{order.items}</TableCell>
                          <TableCell>
                            <Badge variant={status.variant}>
                              {status.icon}
                              {status.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">{order.total}</TableCell>
                        </TableRow>
                      )
                    })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
