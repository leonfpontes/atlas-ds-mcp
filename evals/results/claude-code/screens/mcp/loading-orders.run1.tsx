import { useEffect, useState } from "react"
import { CircleCheck, CircleX, Package, Truck, TriangleAlert, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const LOAD_DELAY_MS = 1500

// Widths of the placeholder bars for each skeleton row, matched to the loaded columns.
const SKELETON_ROWS = [
  { order: "w-16", customer: "w-32", date: "w-20", status: "w-20", total: "w-14" },
  { order: "w-14", customer: "w-40", date: "w-24", status: "w-16", total: "w-12" },
  { order: "w-18", customer: "w-28", date: "w-20", status: "w-24", total: "w-16" },
  { order: "w-16", customer: "w-36", date: "w-24", status: "w-20", total: "w-14" },
  { order: "w-14", customer: "w-32", date: "w-20", status: "w-16", total: "w-12" },
]

type OrderStatus = "Paid" | "Packing" | "Shipped" | "Refunded"

type StatusStyle = {
  variant: "success" | "warning" | "info" | "destructive"
  icon: LucideIcon
}

const STATUS_STYLES: Record<OrderStatus, StatusStyle> = {
  Paid: { variant: "success", icon: CircleCheck },
  Packing: { variant: "warning", icon: Package },
  Shipped: { variant: "info", icon: Truck },
  Refunded: { variant: "destructive", icon: CircleX },
}

type Order = {
  id: string
  customer: string
  date: string
  status: OrderStatus
  total: string
}

const ORDERS: Order[] = [
  { id: "#1048", customer: "Maya Okafor", date: "Dec 6, 2026", status: "Paid", total: "$84.00" },
  { id: "#1047", customer: "Tomas Lindqvist", date: "Dec 6, 2026", status: "Packing", total: "$32.50" },
  { id: "#1046", customer: "Priya Raman", date: "Dec 5, 2026", status: "Shipped", total: "$128.75" },
  { id: "#1045", customer: "Eli Brandt", date: "Dec 5, 2026", status: "Paid", total: "$19.20" },
  { id: "#1044", customer: "Hana Mori", date: "Dec 4, 2026", status: "Refunded", total: "$56.00" },
  { id: "#1043", customer: "Sam Whitaker", date: "Dec 4, 2026", status: "Paid", total: "$41.90" },
]

export default function LoadingOrders() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), LOAD_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Orders</CardTitle>
        <CardDescription>Fernhill Market · Last 30 days</CardDescription>
        <CardAction>
          <Badge variant="warning">
            <TriangleAlert />
            Example data
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <div role="region" aria-label="Fernhill Market orders" aria-busy={isLoading}>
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
              {isLoading
                ? SKELETON_ROWS.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Skeleton className={`h-4 ${row.order}`} />
                      </TableCell>
                      <TableCell>
                        <Skeleton className={`h-4 ${row.customer}`} />
                      </TableCell>
                      <TableCell>
                        <Skeleton className={`h-4 ${row.date}`} />
                      </TableCell>
                      <TableCell>
                        <Skeleton className={`h-5 ${row.status}`} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className={`ml-auto h-4 ${row.total}`} />
                      </TableCell>
                    </TableRow>
                  ))
                : ORDERS.map((order) => {
                    const style = STATUS_STYLES[order.status]
                    const StatusIcon = style.icon
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell className="text-muted-foreground">{order.date}</TableCell>
                        <TableCell>
                          <Badge variant={style.variant}>
                            <StatusIcon />
                            {order.status}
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
  )
}
