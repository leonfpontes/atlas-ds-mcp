import { useEffect, useState } from "react"
import { CircleCheck, CircleX, Clock } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

const LOAD_DELAY_MS = 1500
const SKELETON_ROW_COUNT = 5

const STORE_NAME = "Fernhill Market"

const ORDERS = [
  { id: "#1042", customer: "Maya Okafor", status: "paid", total: "$84.00" },
  { id: "#1043", customer: "Liam Brennan", status: "pending", total: "$23.50" },
  { id: "#1044", customer: "Priya Nair", status: "paid", total: "$156.20" },
  { id: "#1045", customer: "Tomas Reyes", status: "refunded", total: "$41.75" },
  { id: "#1046", customer: "Hana Sato", status: "paid", total: "$12.90" },
] as const

type OrderStatus = (typeof ORDERS)[number]["status"]

const STATUS_BADGE: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "info" | "destructive"
    icon: typeof CircleCheck
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  pending: { label: "Pending", variant: "info", icon: Clock },
  refunded: { label: "Refunded", variant: "destructive", icon: CircleX },
}

export default function LoadingOrdersScreen() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), LOAD_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Orders</CardTitle>
        <CardDescription>{STORE_NAME}, last 30 days</CardDescription>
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
                        <Skeleton className="h-5 w-20" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="ml-auto h-4 w-16" />
                      </TableCell>
                    </TableRow>
                  ))
                : ORDERS.map((order) => {
                    const status = STATUS_BADGE[order.status]
                    const StatusIcon = status.icon
                    return (
                      <TableRow key={order.id}>
                        <TableCell>{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>
                            <StatusIcon />
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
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
