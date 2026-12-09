import { useState } from "react"
import {
  CircleCheck,
  CircleX,
  Package,
  Printer,
  Save,
  Truck,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

type OrderStatus = "paid" | "packing" | "shipped" | "cancelled"

const ORDER = {
  number: "1042",
  customer: "Maya Okafor",
  placedAt: "12 May 2025, 09:14",
  total: "$84.00",
  itemCount: 6,
  status: "packing" as OrderStatus,
}

const STATUS_DISPLAY: Record<
  OrderStatus,
  {
    label: string
    variant: "success" | "warning" | "info" | "destructive"
    icon: typeof CircleCheck
  }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.status)
  const [cancelOpen, setCancelOpen] = useState(false)

  const isCancelled = status === "cancelled"
  const isShipped = status === "shipped"
  const isClosed = isCancelled || isShipped

  const current = STATUS_DISPLAY[status]
  const StatusIcon = current.icon

  const handleSave = () => {
    toast.success(`Order #${ORDER.number} saved`)
  }

  const handlePrint = () => {
    window.print()
  }

  const handleMarkShipped = () => {
    setStatus("shipped")
    toast.success(`Order #${ORDER.number} marked as shipped`)
  }

  const handleCancelOrder = () => {
    setStatus("cancelled")
    setCancelOpen(false)
    toast.success(`Order #${ORDER.number} cancelled`)
  }

  return (
    <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">
          {ORDER.customer} · Placed {ORDER.placedAt} · {ORDER.itemCount} items · {ORDER.total}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">
            Order #{ORDER.number}
          </h1>
          <Badge variant={current.variant}>
            <StatusIcon />
            {current.label}
          </Badge>
        </div>
        {isClosed && (
          <p className="text-sm text-muted-foreground">
            {isCancelled
              ? "This order is cancelled, so its actions are unavailable."
              : "This order has shipped. Marking it as shipped again is not needed."}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={handlePrint}>
          <Printer />
          Print packing slip
        </Button>
        <Button
          variant="secondary"
          onClick={handleMarkShipped}
          disabled={isClosed}
        >
          <Truck />
          Mark as shipped
        </Button>
        <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive" disabled={isClosed}>
              <CircleX />
              Cancel order
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel order #{ORDER.number}?</DialogTitle>
              <DialogDescription>
                The order for {ORDER.customer} will stop packing and shipping.
                The customer is not refunded automatically, and this can't be
                undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Keep order</Button>
              </DialogClose>
              <Button variant="destructive" onClick={handleCancelOrder}>
                Cancel order #{ORDER.number}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Button onClick={handleSave} disabled={isCancelled}>
          <Save />
          Save changes
        </Button>
      </div>
    </header>
  )
}
