import { useEffect, useState } from "react"
import { CircleCheck, CircleX, Clock, Package, Truck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type OrderStatus = "paid" | "packing" | "shipped" | "pending" | "cancelled"

type Order = {
  id: string
  customer: string
  date: string
  status: OrderStatus
  total: number
}

const ORDERS: Order[] = [
  { id: "#1048", customer: "Maya Okafor", date: "12 May 2025", status: "shipped", total: 84.0 },
  { id: "#1047", customer: "Tom Lindqvist", date: "12 May 2025", status: "packing", total: 32.5 },
  { id: "#1046", customer: "Priya Raman", date: "11 May 2025", status: "paid", total: 117.2 },
  { id: "#1045", customer: "Jonas Weber", date: "11 May 2025", status: "pending", total: 19.9 },
  { id: "#1044", customer: "Elena Rossi", date: "10 May 2025", status: "cancelled", total: 56.0 },
]

const STATUS: Record<OrderStatus, { label: string; variant: "success" | "warning" | "info" | "secondary" | "destructive"; icon: typeof CircleCheck }> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  pending: { label: "Pending", variant: "secondary", icon: Clock },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const LOADING_ROWS = [0, 1, 2, 3, 4]

export default function FernhillMarketOrdersPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 1500)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Fernhill Market · Last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div role="region" aria-label="Orders" aria-busy="true">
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
                  {LOADING_ROWS.map((row) => (
                    <TableRow key={row}>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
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
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ORDERS.map((order) => {
                  const status = STATUS[order.status]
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
                      <TableCell className="text-right">{money.format(order.total)}</TableCell>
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
