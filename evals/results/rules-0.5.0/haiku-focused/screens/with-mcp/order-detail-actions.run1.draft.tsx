import { useState } from "react"
import { Ban, CircleX, Clock, Printer, Save, Truck, type LucideIcon } from "lucide-react"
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

type OrderStatus = "packing" | "shipped" | "cancelled"

const ORDER = {
  number: "FM-1042",
  customer: "Elena Ruiz",
  placedAt: "14 May 2025, 09:42",
  total: "$84.00",
  status: "packing" as OrderStatus,
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "warning" | "success" | "destructive"; icon: LucideIcon }
> = {
  packing: { label: "Packing", variant: "warning", icon: Clock },
  shipped: { label: "Shipped", variant: "success", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleX },
}

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.status)

  const meta = STATUS_META[status]
  const StatusIcon = meta.icon
  const isClosed = status === "shipped" || status === "cancelled"

  function handleSave() {
    toast.success(`Changes to order ${ORDER.number} saved`)
  }

  function handlePrint() {
    window.print()
  }

  function handleMarkShipped() {
    setStatus("shipped")
    toast.success(`Order ${ORDER.number} marked as shipped`)
  }

  function handleCancel() {
    setStatus("cancelled")
    toast.success(`Order ${ORDER.number} cancelled`)
  }

  return (
    <header className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-start md:justify-between">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">Order {ORDER.number}</h1>
          <Badge variant={meta.variant} className="gap-1">
            <StatusIcon className="size-3.5" aria-hidden="true" />
            {meta.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {ORDER.customer} · Placed {ORDER.placedAt} · Total {ORDER.total}
        </p>
        {isClosed && (
          <p className="text-sm text-muted-foreground">
            {status === "shipped"
              ? "This order has shipped. Shipping actions are no longer available."
              : "This order is cancelled. Shipping and cancel actions are no longer available."}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={handlePrint}>
          <Printer aria-hidden="true" />
          Print packing slip
        </Button>
        <Button variant="secondary" onClick={handleSave}>
          <Save aria-hidden="true" />
          Save changes
        </Button>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="destructive" disabled={isClosed}>
              <Ban aria-hidden="true" />
              Cancel order
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel order {ORDER.number}?</DialogTitle>
              <DialogDescription>
                The order for {ORDER.customer} will stop packing and {ORDER.total} will not be
                charged. This can't be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Keep order</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="destructive" onClick={handleCancel}>
                  Cancel order {ORDER.number}
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button onClick={handleMarkShipped} disabled={isClosed}>
          <Truck aria-hidden="true" />
          Mark as shipped
        </Button>
      </div>
    </header>
  )
}
