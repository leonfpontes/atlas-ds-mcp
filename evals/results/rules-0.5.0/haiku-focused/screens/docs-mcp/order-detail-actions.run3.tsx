import { useState } from "react"
import {
  CircleCheck,
  Clock,
  Package,
  Printer,
  Save,
  Truck,
  XCircle,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"

type OrderStatus = "pending" | "packing" | "shipped" | "cancelled"

type StatusConfig = {
  label: string
  variant: "secondary" | "warning" | "info" | "destructive" | "success"
  icon: LucideIcon
}

const STATUS: Record<OrderStatus, StatusConfig> = {
  pending: { label: "Pending", variant: "secondary", icon: Clock },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: XCircle },
}

const ORDER = {
  number: "1042",
  placedOn: "14 May 2025, 09:42",
  customer: "Harbor Lane Cafe",
  total: "$84.00",
  status: "packing" as OrderStatus,
}

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.status)
  const [cancelOpen, setCancelOpen] = useState(false)

  const current = STATUS[status]
  const StatusIcon = current.icon

  const canShip = status === "pending" || status === "packing"
  const canCancel = status === "pending" || status === "packing"

  const unavailableHint =
    status === "shipped"
      ? "Shipped orders can't be cancelled or shipped again."
      : status === "cancelled"
        ? "Cancelled orders can't be shipped or cancelled again."
        : null

  function handleSave() {
    toast.success(`Order #${ORDER.number} saved`)
  }

  function handlePrint() {
    window.print()
  }

  function handleMarkShipped() {
    setStatus("shipped")
    toast.success(`Order #${ORDER.number} marked as shipped`)
  }

  function handleConfirmCancel() {
    setStatus("cancelled")
    setCancelOpen(false)
    toast.success(`Order #${ORDER.number} cancelled`)
  }

  return (
    <header className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-start md:justify-between">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Order #{ORDER.number}
          </h1>
          <Badge variant={current.variant}>
            <StatusIcon className="size-3.5" aria-hidden="true" />
            {current.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Placed {ORDER.placedOn} · {ORDER.customer} · {ORDER.total}
        </p>
        {unavailableHint && (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CircleCheck className="size-3.5 shrink-0" aria-hidden="true" />
            {unavailableHint}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={handlePrint}>
          <Printer className="size-4" aria-hidden="true" />
          Print packing slip
        </Button>

        <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive" disabled={!canCancel}>
              <XCircle className="size-4" aria-hidden="true" />
              Cancel order
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel order #{ORDER.number}?</DialogTitle>
              <DialogDescription>
                The order will be marked as cancelled and the customer will be
                notified. Packing stops and {ORDER.total} is not charged. This
                can't be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Keep order</Button>
              </DialogClose>
              <Button variant="destructive" onClick={handleConfirmCancel}>
                Cancel order #{ORDER.number}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button variant="secondary" onClick={handleMarkShipped} disabled={!canShip}>
          <Truck className="size-4" aria-hidden="true" />
          Mark as shipped
        </Button>

        <Button onClick={handleSave}>
          <Save className="size-4" aria-hidden="true" />
          Save changes
        </Button>
      </div>
    </header>
  )
}
