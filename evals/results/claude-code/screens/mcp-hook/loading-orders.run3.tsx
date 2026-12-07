import { useEffect, useState, type ReactNode } from "react"
import { CircleCheck, Clock, RotateCcw } from "lucide-react"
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
const SKELETON_ROWS = 5

type OrderStatus = "paid" | "pending" | "refunded"

const ORDERS: {
  id: string
  customer: string
  date: string
  status: OrderStatus
  total: number
}[] = [
  { id: "#1042", customer: "Maya Chen", date: "Dec 2, 2026", status: "paid", total: 84 },
  { id: "#1041", customer: "Owen Parker", date: "Dec 2, 2026", status: "pending", total: 32.5 },
  { id: "#1040", customer: "Priya Nair", date: "Dec 1, 2026", status: "paid", total: 119.9 },
  { id: "#1039", customer: "Lucas Berg", date: "Nov 30, 2026", status: "refunded", total: 46 },
  { id: "#1038", customer: "Amara Okafor", date: "Nov 29, 2026", status: "paid", total: 205.25 },
]

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; variant: "success" | "info" | "outline"; icon: ReactNode }
> = {
  paid: { label: "Paid", variant: "success", icon: <CircleCheck /> },
  pending: { label: "Pending", variant: "info", icon: <Clock /> },
  refunded: { label: "Refunded", variant: "outline", icon: <RotateCcw /> },
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export default function LoadingOrders() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), LOAD_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div role="region" aria-label="Fernhill Market orders" aria-busy={isLoading}>
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Fernhill Market · Last 7 days</CardDescription>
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
                ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
                    <TableRow key={`skeleton-${index}`}>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-28" />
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
                    const status = STATUS_BADGE[order.status]
                    return (
                      <TableRow key={order.id}>
                        <TableCell>{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>{order.date}</TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>
                            {status.icon}
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">{money.format(order.total)}</TableCell>
                      </TableRow>
                    )
                  })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
