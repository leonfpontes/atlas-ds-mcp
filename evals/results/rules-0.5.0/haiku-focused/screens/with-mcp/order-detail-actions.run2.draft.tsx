import { useState } from "react"
import { Ban, Clock, PackageOpen, Printer, Save, Truck, type LucideIcon } from "lucide-react"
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

type OrderStatus = "new" | "packing" | "shipped" | "cancelled"

type StatusDisplay = {
  label: string
  variant: "info" | "warning" | "success" | "destructive"
  icon: LucideIcon
}

const STATUS_DISPLAY: Record<OrderStatus, StatusDisplay> = {
  new: { label: "New", variant: "info", icon: Clock },
  packing: { label: "Packing", variant: "warning", icon: PackageOpen },
  shipped: { label: "Shipped", variant: "success", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: Ban },
}

const ORDER = {
  number: "1042",
  placedOn: "Mar 14, 2025",
  customer: "Maya Lindqvist",
  initialStatus: "packing" as OrderStatus,
}

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.initialStatus)
  const [cancelOpen, setCancelOpen] = useState(false)

  const isClosed = status === "shipped" || status === "cancelled"
  const current = STATUS_DISPLAY[status]
  const StatusIcon = current.icon

  function handleSave() {
    toast.success(`Order #${ORDER.number} saved`)
  }

  function handlePrint() {
    toast.success(`Packing slip for #${ORDER.number} sent to the printer`)
  }

  function handleShip() {
    setStatus("shipped")
    toast.success(`Order #${ORDER.number} marked as shipped`)
  }

  function handleCancel() {
    setStatus("cancelled")
    setCancelOpen(false)
    toast.success(`Order #${ORDER.number} cancelled`)
  }

  return (
    <header className="flex flex-col gap-4 border-b border-border bg-background pb-6 md:flex-row md:items-start md:justify-between">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">Order #{ORDER.number}</h1>
          <Badge variant={current.variant}>
            <StatusIcon aria-hidden="true" />
            {current.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Placed {ORDER.placedOn} · {ORDER.customer}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={handlePrint}>
          <Printer aria-hidden="true" />
          Print packing slip
        </Button>

        <Button variant="outline" onClick={handleShip} disabled={isClosed}>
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
                The order moves to Cancelled and its items go back to stock. The customer is not refunded
                automatically.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Keep order</Button>
              </DialogClose>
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
