import { useEffect, useState } from "react"
import { CircleCheck, CircleX, Clock, Package, Truck, type LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"

type OrderStatus = "paid" | "packing" | "shipped" | "refunded" | "pending"

type Order = {
  id: string
  customer: string
  date: string
  items: number
  status: OrderStatus
  total: number
}

const STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive" | "outline"
    icon: LucideIcon
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  refunded: { label: "Refunded", variant: "destructive", icon: CircleX },
  pending: { label: "Pending", variant: "outline", icon: Clock },
}

const ORDERS: Order[] = [
  { id: "#FM-1042", customer: "Elena Ruiz", date: "12 May 2025", items: 3, status: "paid", total: 84.0 },
  { id: "#FM-1041", customer: "Tomas Berg", date: "12 May 2025", items: 1, status: "packing", total: 23.5 },
  { id: "#FM-1040", customer: "Aisha Khan", date: "11 May 2025", items: 6, status: "shipped", total: 156.2 },
  { id: "#FM-1039", customer: "Lucas Moreau", date: "11 May 2025", items: 2, status: "pending", total: 41.9 },
  { id: "#FM-1038", customer: "Priya Nair", date: "10 May 2025", items: 4, status: "refunded", total: 67.4 },
  { id: "#FM-1037", customer: "Owen Walsh", date: "10 May 2025", items: 2, status: "paid", total: 38.0 },
]

const SKELETON_ROWS = 5

const formatMoney = (value: number) => `$${value.toFixed(2)}`

export default function FernhillOrdersScreen() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 1200)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Fernhill Market · Last 30 days</CardDescription>
          <CardAction>
            <Badge variant="warning">Example data</Badge>
          </CardAction>
        </CardHeader>

        <CardContent>
          <div
            role="region"
            aria-label="Fernhill Market orders"
            aria-busy={isLoading}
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
                {isLoading
                  ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
                      <TableRow key={`skeleton-${index}`}>
                        <TableCell>
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-32" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-24" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-5 w-20" />
                        </TableCell>
                        <TableCell className="text-right">
                          <Skeleton className="ml-auto h-4 w-8" />
                        </TableCell>
                        <TableCell className="text-right">
                          <Skeleton className="ml-auto h-4 w-16" />
                        </TableCell>
                      </TableRow>
                    ))
                  : ORDERS.map((order) => {
                      const status = STATUS_CONFIG[order.status]
                      const StatusIcon = status.icon

                      return (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.id}</TableCell>
                          <TableCell>{order.customer}</TableCell>
                          <TableCell className="text-muted-foreground">{order.date}</TableCell>
                          <TableCell>
                            <Badge variant={status.variant}>
                              <StatusIcon className="size-3.5" aria-hidden="true" />
                              {status.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">{order.items}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatMoney(order.total)}
                          </TableCell>
                        </TableRow>
                      )
                    })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
