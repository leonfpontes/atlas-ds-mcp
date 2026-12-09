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
  TableCaption,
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
  items: number
  total: number
}

const LOAD_DELAY_MS = 1200
const SKELETON_ROWS = 5

const ORDERS: Order[] = [
  { id: "#1048", customer: "Maya Lindqvist", date: "Mar 14, 2025", status: "shipped", items: 3, total: 128.5 },
  { id: "#1047", customer: "Owen Ostrowski", date: "Mar 14, 2025", status: "packing", items: 1, total: 42.0 },
  { id: "#1046", customer: "Priya Raman", date: "Mar 13, 2025", status: "paid", items: 5, total: 214.75 },
  { id: "#1045", customer: "Tomás Herrera", date: "Mar 13, 2025", status: "cancelled", items: 2, total: 36.2 },
  { id: "#1044", customer: "Aiko Tanaka", date: "Mar 12, 2025", status: "shipped", items: 4, total: 97.4 },
  { id: "#1043", customer: "Liam Brennan", date: "Mar 12, 2025", status: "paid", items: 2, total: 58.9 },
]

const STATUS: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: LucideIcon }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

const SKELETON_WIDTHS = {
  order: "w-16",
  customer: "w-40",
  date: "w-24",
  status: "w-20",
  items: "w-8",
  total: "w-16",
} as const

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function FernhillOrdersScreen() {
  const [orders, setOrders] = useState<Order[] | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setOrders(ORDERS), LOAD_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  const isLoading = orders === null

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <Card
        role="region"
        aria-label="Fernhill Market orders"
        aria-busy={isLoading}
      >
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Fernhill Market · Last 30 days</CardDescription>
          {!isLoading && (
            <div>
              <Badge variant="warning">Example data</Badge>
            </div>
          )}
        </CardHeader>

        <CardContent>
          {isLoading ? (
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
                {Array.from({ length: SKELETON_ROWS }, (_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton className={`h-4 ${SKELETON_WIDTHS.order}`} />
                    </TableCell>
                    <TableCell>
                      <Skeleton className={`h-4 ${SKELETON_WIDTHS.customer}`} />
                    </TableCell>
                    <TableCell>
                      <Skeleton className={`h-4 ${SKELETON_WIDTHS.date}`} />
                    </TableCell>
                    <TableCell>
                      <Skeleton className={`h-5 ${SKELETON_WIDTHS.status}`} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className={`ml-auto h-4 ${SKELETON_WIDTHS.items}`} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className={`ml-auto h-4 ${SKELETON_WIDTHS.total}`} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableCaption>Orders placed in the last 30 days.</TableCaption>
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
                {orders.map((order) => {
                  const status = STATUS[order.status]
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
                      <TableCell className="text-right">{order.items}</TableCell>
                      <TableCell className="text-right">
                        {currency.format(order.total)}
                      </TableCell>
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
