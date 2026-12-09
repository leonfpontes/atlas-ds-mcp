import { useEffect, useState } from "react"
import { CircleCheck, CircleX, Package, Truck, type LucideIcon } from "lucide-react"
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
  total: number
}

const STATUS_META: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive"
    icon: LucideIcon
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

const ORDERS: Order[] = [
  { id: "#1048", customer: "Maya Okafor", date: "12 May 2025", status: "shipped", total: 128.4 },
  { id: "#1047", customer: "Tom Lindqvist", date: "12 May 2025", status: "packing", total: 46.0 },
  { id: "#1046", customer: "Priya Raman", date: "11 May 2025", status: "paid", total: 84.0 },
  { id: "#1045", customer: "Jonah Reyes", date: "11 May 2025", status: "cancelled", total: 19.5 },
  { id: "#1044", customer: "Elena Varga", date: "10 May 2025", status: "shipped", total: 212.75 },
  { id: "#1043", customer: "Sam Whitfield", date: "10 May 2025", status: "paid", total: 57.2 },
]

const SKELETON_ROWS = 5

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function FernhillOrdersPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main className="mx-auto w-full max-w-4xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Fernhill Market · Last 7 days</CardDescription>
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
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading
                  ? Array.from({ length: SKELETON_ROWS }, (_, i) => (
                      <TableRow key={`skeleton-${i}`}>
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
                          <Skeleton className="h-5 w-20" />
                        </TableCell>
                        <TableCell className="text-right">
                          <Skeleton className="ml-auto h-4 w-16" />
                        </TableCell>
                      </TableRow>
                    ))
                  : ORDERS.map((order) => {
                      const meta = STATUS_META[order.status]
                      const Icon = meta.icon
                      return (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.id}</TableCell>
                          <TableCell>{order.customer}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {order.date}
                          </TableCell>
                          <TableCell>
                            <Badge variant={meta.variant}>
                              <Icon />
                              {meta.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {money.format(order.total)}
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
