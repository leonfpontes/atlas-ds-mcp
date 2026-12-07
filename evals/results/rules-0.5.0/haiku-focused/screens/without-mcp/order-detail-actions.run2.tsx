import { useState } from "react"
import { ArrowLeft, Ban, Printer, Save, Truck } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type OrderStatus = "pending" | "processing" | "shipped" | "cancelled"

const ORDER = {
  number: "FM-10482",
  placedAt: "14 May 2025, 09:42",
  customer: "Maya Okafor",
  channel: "Online store",
  initialStatus: "processing" as OrderStatus,
  initialNote: "Leave at side door if no answer.",
}

const STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "border-amber-300 bg-amber-50 text-amber-800",
  },
  processing: {
    label: "Processing",
    className: "border-sky-300 bg-sky-50 text-sky-800",
  },
  shipped: {
    label: "Shipped",
    className: "border-emerald-300 bg-emerald-50 text-emerald-800",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-rose-300 bg-rose-50 text-rose-800",
  },
}

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.initialStatus)
  const [note, setNote] = useState(ORDER.initialNote)
  const [savedNote, setSavedNote] = useState(ORDER.initialNote)

  const isFinal = status === "shipped" || status === "cancelled"
  const isDirty = note !== savedNote
  const canShip = status === "processing"
  const canCancel = status === "pending" || status === "processing"
  const canPrint = status !== "cancelled"
  const statusMeta = STATUS_META[status]

  const handleSave = () => {
    setSavedNote(note)
    toast.success(`Changes saved to ${ORDER.number}`)
  }

  const handlePrint = () => {
    window.print()
    toast.message(`Packing slip for ${ORDER.number} sent to printer`)
  }

  const handleMarkShipped = () => {
    setStatus("shipped")
    toast.success(`${ORDER.number} marked as shipped`)
  }

  const handleCancel = () => {
    setStatus("cancelled")
    toast.success(`${ORDER.number} has been cancelled`)
  }

  return (
    <header className="flex flex-col gap-4 border-b border-border bg-background px-6 py-5">
      <div>
        <a
          href="/orders"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Orders
        </a>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Order {ORDER.number}
            </h1>
            <Badge variant="outline" className={statusMeta.className}>
              {statusMeta.label}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Placed {ORDER.placedAt} by {ORDER.customer} via {ORDER.channel}
          </p>
          <div className="mt-1 flex max-w-xl flex-col gap-1.5">
            <label htmlFor="order-internal-note" className="text-xs font-medium text-muted-foreground">
              Internal note
            </label>
            <textarea
              id="order-internal-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              disabled={isFinal}
              rows={2}
              className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={handlePrint}
            disabled={!canPrint}
          >
            <Printer className="size-4" aria-hidden="true" />
            Print packing slip
          </Button>

          <Button
            variant="outline"
            onClick={handleSave}
            disabled={!isDirty}
          >
            <Save className="size-4" aria-hidden="true" />
            Save changes
          </Button>

          <Separator orientation="vertical" className="hidden h-8 sm:block" />

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={!canCancel}>
                <Ban className="size-4" aria-hidden="true" />
                Cancel order
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel order {ORDER.number}?</AlertDialogTitle>
                <AlertDialogDescription>
                  The customer will be notified and the order can no longer be shipped.
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep order</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleCancel}
                  className="bg-destructive text-white hover:bg-destructive/90"
                >
                  Cancel order
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Button onClick={handleMarkShipped} disabled={!canShip}>
            <Truck className="size-4" aria-hidden="true" />
            Mark as shipped
          </Button>
        </div>
      </div>
    </header>
  )
}
