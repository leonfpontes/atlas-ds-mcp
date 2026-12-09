import { useState } from "react"
import { Printer, Save, Truck, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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

type OrderStatus = "pending" | "packed" | "shipped" | "cancelled"

const ORDER = {
  number: "FM-10482",
  placedAt: "14 May 2025, 09:42",
  customer: "Hannah Brooks",
  channel: "Online store",
  itemCount: 6,
  initialStatus: "packed" as OrderStatus,
  initialNote: "Leave at side gate if no answer.",
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pending: { label: "Pending", variant: "outline" },
  packed: { label: "Packed", variant: "secondary" },
  shipped: { label: "Shipped", variant: "default" },
  cancelled: { label: "Cancelled", variant: "destructive" },
}

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.initialStatus)
  const [note, setNote] = useState(ORDER.initialNote)
  const [savedNote, setSavedNote] = useState(ORDER.initialNote)
  const [isSaving, setIsSaving] = useState(false)

  const isFinal = status === "shipped" || status === "cancelled"
  const hasUnsavedChanges = note !== savedNote
  const statusMeta = STATUS_META[status]

  async function handleSave() {
    setIsSaving(true)
    try {
      // Replace with the real API call that persists the order note.
      await new Promise((resolve) => setTimeout(resolve, 600))
      setSavedNote(note)
      toast.success(`Changes to ${ORDER.number} saved`)
    } catch {
      toast.error("Could not save changes. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  function handlePrint() {
    window.print()
    toast.success(`Packing slip for ${ORDER.number} sent to printer`)
  }

  function handleMarkShipped() {
    setStatus("shipped")
    toast.success(`${ORDER.number} marked as shipped`)
  }

  function handleCancelOrder() {
    setStatus("cancelled")
    toast.success(`${ORDER.number} has been cancelled`)
  }

  return (
    <section className="w-full rounded-xl border bg-card text-card-foreground shadow-sm">
      <div className="flex flex-col gap-4 p-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              Order {ORDER.number}
            </h1>
            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Placed {ORDER.placedAt} · {ORDER.channel} · {ORDER.itemCount} items
          </p>
          <p className="text-sm">
            <span className="text-muted-foreground">Customer: </span>
            <span className="font-medium">{ORDER.customer}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={handlePrint}
          >
            <Printer className="size-4" />
            Print packing slip
          </Button>

          <Button
            variant="outline"
            onClick={handleMarkShipped}
            disabled={isFinal}
          >
            <Truck className="size-4" />
            Mark as shipped
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={isFinal}>
                <XCircle className="size-4" />
                Cancel order
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel order {ORDER.number}?</AlertDialogTitle>
                <AlertDialogDescription>
                  The customer will be notified and the order can no longer be
                  fulfilled. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep order</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleCancelOrder}
                  className="bg-destructive text-white hover:bg-destructive/90"
                >
                  Cancel order
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-3 p-6">
        <label htmlFor="order-note" className="text-sm font-medium">
          Internal note
        </label>
        <textarea
          id="order-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          disabled={status === "cancelled"}
          rows={2}
          className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {hasUnsavedChanges ? "You have unsaved changes." : "All changes saved."}
          </p>
          <Button
            onClick={handleSave}
            disabled={!hasUnsavedChanges || isSaving || status === "cancelled"}
          >
            <Save className="size-4" />
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>
    </section>
  )
}
