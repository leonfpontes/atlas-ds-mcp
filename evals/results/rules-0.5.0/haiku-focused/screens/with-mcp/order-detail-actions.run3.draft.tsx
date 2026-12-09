import { useState } from "react"
import { Ban, CircleCheck, CircleX, Package, Printer, Save, Truck } from "lucide-react"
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
} from "@/components/ui/dialog"

type OrderStatus = "paid" | "packing" | "shipped" | "cancelled"

const ORDER = {
  number: "1042",
  customer: "Maple Street Bakery",
  placedOn: "14 May 2025",
  total: "$84.00",
  status: "packing" as OrderStatus,
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; icon: typeof Package }
> = {
  paid: { label: "Paid", variant: "success", icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", icon: Package },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.status)
  const [cancelOpen, setCancelOpen] = useState(false)

  const meta = STATUS_META[status]
  const StatusIcon = meta.icon
  const isClosed = status === "shipped" || status === "cancelled"

  function handleSave() {
    toast.success(`Order #${ORDER.number} saved`)
  }

  function handlePrint() {
    window.print()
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
    <header className="flex flex-col gap-4 border-b border-border bg-background pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-foreground">Order #{ORDER.number}</h1>
            <Badge variant={meta.variant}>
              <StatusIcon />
              {meta.label}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {ORDER.customer} · Placed {ORDER.placedOn} · Total {ORDER.total}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer />
            Print packing slip
          </Button>
          <Button variant="outline" onClick={handleShip} disabled={isClosed}>
            <Truck />
            Mark as shipped
          </Button>
          <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
            <Button
              variant="destructive"
              disabled={isClosed}
              onClick={() => setCancelOpen(true)}
            >
              <Ban />
              Cancel order
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Cancel order #{ORDER.number}?</DialogTitle>
                <DialogDescription>
                  The order will stop being packed and shipped. The customer is not refunded
                  automatically, so issue a refund separately if payment was taken.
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
          <Button onClick={handleSave} disabled={isClosed}>
            <Save />
            Save changes
          </Button>
        </div>
      </div>

      {isClosed && (
        <p className="text-sm text-muted-foreground">
          This order is {meta.label.toLowerCase()}, so it can no longer be shipped or cancelled.
        </p>
      )}
    </header>
  )
}
