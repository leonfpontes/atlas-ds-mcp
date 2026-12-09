import { useEffect, useState } from "react"
import { CircleCheck, Clock, Truck } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Toaster } from "@/components/ui/sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type OrderStatus = "paid" | "shipped" | "pending"

type Order = {
  id: string
  customer: string
  date: string
  status: OrderStatus
  total: number
}

const LOAD_DELAY_MS = 1500
const SKELETON_ROW_COUNT = 5

const STATUS_BADGE: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "info" | "secondary"
    icon: typeof CircleCheck
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  pending: { label: "Pending", variant: "secondary", icon: Clock },
}

const SKELETON_WIDTHS = ["w-16", "w-32", "w-24", "w-20", "w-16"]

const ORDERS: Order[] = [
  {
    id: "FH-1042",
    customer: "Maya Lindqvist",
    date: "Dec 5, 2026",
    status: "paid",
    total: 84,
  },
  {
    id: "FH-1041",
    customer: "Tomás Rivera",
    date: "Dec 5, 2026",
    status: "shipped",
    total: 132.5,
  },
  {
    id: "FH-1040",
    customer: "Priya Natarajan",
    date: "Dec 4, 2026",
    status: "pending",
    total: 47.2,
  },
  {
    id: "FH-1039",
    customer: "Owen Clarke",
    date: "Dec 4, 2026",
    status: "paid",
    total: 219,
  },
  {
    id: "FH-1038",
    customer: "Aiko Tanaka",
    date: "Dec 3, 2026",
    status: "shipped",
    total: 58.9,
  },
]

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function LoadingOrdersScreen() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoading(false)
      toast.success("Orders loaded")
    }, LOAD_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [])

  return (
    <main className="mx-auto w-full max-w-4xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Fernhill Market · Last 30 days</CardDescription>
          <CardAction>
            <Badge variant="warning">Example data</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div role="region" aria-label="Orders" aria-busy={isLoading}>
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
                  ? Array.from({ length: SKELETON_ROW_COUNT }, (_, rowIndex) => (
                      <TableRow key={`skeleton-${rowIndex}`}>
                        {SKELETON_WIDTHS.map((width, cellIndex) => (
                          <TableCell
                            key={`skeleton-${rowIndex}-${cellIndex}`}
                            className={cellIndex === 4 ? "text-right" : undefined}
                          >
                            <Skeleton
                              className={`h-4 ${width} ${cellIndex === 4 ? "ml-auto" : ""}`}
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  : ORDERS.map((order) => {
                      const status = STATUS_BADGE[order.status]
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
                          <TableCell className="text-right">
                            {currency.format(order.total)}
                          </TableCell>
                        </TableRow>
                      )
                    })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Toaster />
    </main>
  )
}
