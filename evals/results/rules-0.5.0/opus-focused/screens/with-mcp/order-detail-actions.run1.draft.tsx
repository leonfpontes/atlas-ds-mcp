import { useState } from "react";
import { toast } from "sonner";
import { Ban, CircleCheck, CircleX, Clock, Package, Printer, Save, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";

type OrderStatus = "paid" | "packing" | "shipped" | "cancelled";

const STATUS: Record<
  OrderStatus,
  { label: string; variant: "success" | "warning" | "info" | "destructive"; Icon: typeof CircleCheck }
> = {
  paid: { label: "Paid", variant: "success", Icon: CircleCheck },
  packing: { label: "Packing", variant: "warning", Icon: Clock },
  shipped: { label: "Shipped", variant: "info", Icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", Icon: CircleX },
};

const ORDER = {
  number: "1042",
  placedAt: "May 14, 2025 at 9:32 AM",
  customer: "Maya Okafor",
  itemCount: 6,
  total: "$84.00",
  status: "packing" as OrderStatus,
};

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>(ORDER.status);
  const [cancelOpen, setCancelOpen] = useState(false);

  const { label, variant, Icon } = STATUS[status];
  const isClosed = status === "shipped" || status === "cancelled";

  function handleSave() {
    toast.success(`Order #${ORDER.number} saved`);
  }

  function handlePrint() {
    toast(`Packing slip for #${ORDER.number} sent to the printer`);
  }

  function handleShip() {
    setStatus("shipped");
    toast.success(`Order #${ORDER.number} marked as shipped`, {
      description: `${ORDER.customer} gets a shipping email.`,
    });
  }

  function handleCancel() {
    setStatus("cancelled");
    setCancelOpen(false);
    toast(`Order #${ORDER.number} cancelled`, {
      description: `${ORDER.total} will be refunded to ${ORDER.customer}.`,
    });
  }

  return (
    <div className="bg-background text-foreground">
      <header className="flex flex-col gap-4 border-b border-border px-6 py-5">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Fernhill Market</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Orders</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>#{ORDER.number}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight">Order #{ORDER.number}</h1>
              <Badge variant={variant}>
                <Icon aria-hidden="true" />
                {label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Placed {ORDER.placedAt} by {ORDER.customer} · {ORDER.itemCount} items · {ORDER.total}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" disabled={isClosed}>
                  <Ban aria-hidden="true" />
                  Cancel order
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Cancel order #{ORDER.number}?</DialogTitle>
                  <DialogDescription>
                    {ORDER.customer} gets {ORDER.total} back and the {ORDER.itemCount} items return to
                    stock. This can't be undone.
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

            <Button variant="outline" onClick={handlePrint} disabled={status === "cancelled"}>
              <Printer aria-hidden="true" />
              Print packing slip
            </Button>

            <Button variant="secondary" onClick={handleShip} disabled={isClosed}>
              <Package aria-hidden="true" />
              Mark as shipped
            </Button>

            <Button onClick={handleSave}>
              <Save aria-hidden="true" />
              Save changes
            </Button>
          </div>
        </div>

        {isClosed && (
          <p className="text-sm text-muted-foreground">
            {status === "shipped"
              ? "This order has shipped, so it can no longer be cancelled or shipped again."
              : "This order is cancelled. You can still save notes on it."}
          </p>
        )}
      </header>
      <Toaster />
    </div>
  );
}
