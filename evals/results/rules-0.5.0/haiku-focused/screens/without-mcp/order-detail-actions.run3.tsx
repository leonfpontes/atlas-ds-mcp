import { useState } from "react";
import { ArrowLeft, Printer, Save, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
} from "@/components/ui/alert-dialog";

type OrderStatus = "pending" | "processing" | "shipped" | "cancelled";

const ORDER = {
  number: "FM-10482",
  customer: "Hannah Okafor",
  placedAt: "14 May 2025, 09:42",
  deliveryDate: "2025-05-16",
  status: "processing" as OrderStatus,
};

const STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300",
  },
  processing: {
    label: "Processing",
    className: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
  },
  shipped: {
    label: "Shipped",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300",
  },
};

// Simulated persistence so the save flow behaves like a real request.
function mockSaveOrder(payload: { deliveryDate: string }): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      void payload;
      resolve();
    }, 600);
  });
}

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.status);
  const [deliveryDate, setDeliveryDate] = useState(ORDER.deliveryDate);
  const [savedDeliveryDate, setSavedDeliveryDate] = useState(ORDER.deliveryDate);
  const [isSaving, setIsSaving] = useState(false);

  const isClosed = status === "shipped" || status === "cancelled";
  const isDirty = deliveryDate !== savedDeliveryDate;
  const statusMeta = STATUS_META[status];

  async function handleSave() {
    setIsSaving(true);
    try {
      await mockSaveOrder({ deliveryDate });
      setSavedDeliveryDate(deliveryDate);
      toast.success(`Changes to ${ORDER.number} saved`);
    } catch {
      toast.error("Could not save changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  function handlePrint() {
    toast.info(`Packing slip for ${ORDER.number} sent to printer`);
    window.print();
  }

  function handleMarkShipped() {
    setStatus("shipped");
    toast.success(`${ORDER.number} marked as shipped`);
  }

  function handleCancelOrder() {
    setStatus("cancelled");
    toast.success(`${ORDER.number} has been cancelled`);
  }

  return (
    <header className="flex flex-col gap-4 pb-6">
      <Button variant="ghost" size="sm" className="-ml-3 w-fit text-muted-foreground">
        <ArrowLeft className="size-4" />
        Back to orders
      </Button>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Order {ORDER.number}</h1>
            <Badge variant="outline" className={statusMeta.className}>
              {statusMeta.label}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {ORDER.customer} · Placed {ORDER.placedAt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="size-4" />
            Print packing slip
          </Button>

          <Button
            variant="outline"
            onClick={handleMarkShipped}
            disabled={isClosed || isSaving}
          >
            <Truck className="size-4" />
            Mark as shipped
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={isClosed || isSaving}>
                <XCircle className="size-4" />
                Cancel order
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel order {ORDER.number}?</AlertDialogTitle>
                <AlertDialogDescription>
                  The order will be marked as cancelled and the customer will be notified.
                  This cannot be undone.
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

          <Button onClick={handleSave} disabled={!isDirty || isSaving || isClosed}>
            <Save className="size-4" />
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-2 sm:max-w-xs">
        <label htmlFor="delivery-date" className="text-sm font-medium">
          Delivery date
        </label>
        <input
          id="delivery-date"
          type="date"
          value={deliveryDate}
          onChange={(event) => setDeliveryDate(event.target.value)}
          disabled={isClosed || isSaving}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        />
        {isDirty && !isClosed && (
          <p className="text-xs text-muted-foreground">You have unsaved changes.</p>
        )}
      </div>
    </header>
  );
}
