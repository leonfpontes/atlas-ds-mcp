import { useState } from "react"
import {
  Ban,
  CircleCheck,
  CircleX,
  Package,
  Printer,
  Save,
  Truck,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

type OrderStatus = "paid" | "packing" | "shipped" | "cancelled"

type StatusMeta = {
  label: string
  variant: "success" | "warning" | "info" | "destructive"
  icon: LucideIcon
}

const STATUS_META: Record<OrderStatus, StatusMeta> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

const ORDER = {
  number: "1042",
  placedAt: "14 May 2025, 09:42",
  customer: "Lena Ortiz",
  total: "$84.00",
  initialStatus: "packing" as OrderStatus,
}

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.initialStatus)
  const [cancelOpen, setCancelOpen] = useState(false)

  const meta = STATUS_META[status]
  const StatusIcon = meta.icon
  const isClosed = status === "shipped" || status === "cancelled"

  const handleSave = () => {
    toast.success(`Order #${ORDER.number} saved`)
  }

  const handlePrint = () => {
    window.print()
    toast(`Packing slip for #${ORDER.number} sent to print`)
  }

  const handleShip = () => {
    setStatus("shipped")
    toast.success(`Order #${ORDER.number} marked as shipped`)
  }

  const handleCancel = () => {
    setStatus("cancelled")
    setCancelOpen(false)
    toast.success(`Order #${ORDER.number} cancelled`)
  }

  return (
    <header className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-start md:justify-between">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Order #{ORDER.number}
          </h1>
          <Badge variant={meta.variant}>
            <StatusIcon aria-hidden="true" />
            {meta.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Placed {ORDER.placedAt} · {ORDER.customer} · {ORDER.total}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={handlePrint}>
          <Printer aria-hidden="true" />
          Print packing slip
        </Button>

        <Button
          variant="secondary"
          onClick={handleShip}
          disabled={isClosed}
        >
          <Truck aria-hidden="true" />
          Mark as shipped
        </Button>

        <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive" disabled={isClosed}>
              <Ban aria-hidden="true" />
              Cancel order
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel order #{ORDER.number}?</DialogTitle>
              <DialogDescription>
                The order will stop packing and the customer will be notified.
                {" "}This can't be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCancelOpen(false)}>
                Keep order
              </Button>
              <Button variant="destructive" onClick={handleCancel}>
                Cancel order #{ORDER.number}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button onClick={handleSave}>
          <Save aria-hidden="true" />
          Save changes
        </Button>
      </div>
    </header>
  )
}
