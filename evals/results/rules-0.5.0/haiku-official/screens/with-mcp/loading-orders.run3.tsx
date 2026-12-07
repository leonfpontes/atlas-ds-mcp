import { useEffect, useState } from "react"
import type { LucideIcon } from "lucide-react"
import { CircleCheck, CircleX, Package, Truck } from "lucide-react"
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

type OrderStatus = "paid" | "packing" | "shipped" | "cancelled"

type Order = {
  id: string
  customer: string
  date: string
  status: OrderStatus
  total: string
}

const LOAD_DELAY_MS = 1200
const SKELETON_ROWS = 5

const STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: LucideIcon }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

const ORDERS: Order[] = [
  { id: "#1042", customer: "Maya Hollis", date: "12 May 2025", status: "paid", total: "$84.00" },
  { id: "#1041", customer: "Owen Reyes", date: "12 May 2025", status: "packing", total: "$31.50" },
  { id: "#1040", customer: "Priya Nair", date: "11 May 2025", status: "shipped", total: "$212.75" },
  { id: "#1039", customer: "Tom Akers", date: "11 May 2025", status: "cancelled", total: "$19.00" },
  { id: "#1038", customer: "Lena Brandt", date: "10 May 2025", status: "paid", total: "$56.20" },
  { id: "#1037", customer: "Diego Ortiz", date: "10 May 2025", status: "shipped", total: "$128.40" },
]

const SKELETON_WIDTHS = ["w-16", "w-32", "w-24", "w-24", "w-16"]

export default function FernhillOrdersPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOrders(ORDERS)
      setIsLoading(false)
    }, LOAD_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [])

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <Card role="region" aria-label="Orders" aria-busy={isLoading}>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Fernhill Market · Last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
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
                ? Array.from({ length: SKELETON_ROWS }, (_, rowIndex) => (
                    <TableRow key={`skeleton-${rowIndex}`}>
                      {SKELETON_WIDTHS.map((width, cellIndex) => (
                        <TableCell
                          key={`skeleton-${rowIndex}-${cellIndex}`}
                          className={cellIndex === 4 ? "text-right" : undefined}
                        >
                          <Skeleton
                            className={`inline-block h-4 ${width} ${cellIndex === 4 ? "ml-auto" : ""}`}
                          />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : orders.map((order) => {
                    const status = STATUS_META[order.status]
                    const StatusIcon = status.icon
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell className="text-muted-foreground">{order.date}</TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>
                            <StatusIcon aria-hidden="true" />
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{order.total}</TableCell>
                      </TableRow>
                    )
                  })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
