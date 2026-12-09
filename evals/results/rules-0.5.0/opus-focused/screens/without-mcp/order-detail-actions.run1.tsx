import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Ban,
  Check,
  CircleDot,
  Loader2,
  MoreHorizontal,
  Printer,
  Save,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toaster } from "@/components/ui/sonner";

type OrderStatus = "awaiting" | "shipped" | "cancelled";

const ORDER = {
  number: "FM-10482",
  placedAt: "Mar 14, 2025 at 9:42 AM",
  channel: "Online store",
  customer: "Priya Natarajan",
  itemCount: 6,
  total: "$84.37",
  payment: "Paid",
  initialNote: "Customer asked for the sourdough to be packed separately from the cold items.",
};

const CARRIERS = [
  { value: "usps", label: "USPS" },
  { value: "ups", label: "UPS" },
  { value: "fedex", label: "FedEx" },
  { value: "local", label: "Fernhill local delivery" },
];

const CANCEL_REASONS = [
  { value: "customer", label: "Customer requested" },
  { value: "stock", label: "Items out of stock" },
  { value: "fraud", label: "Suspected fraud" },
  { value: "other", label: "Other" },
];

const STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "secondary" | "default" | "destructive"; icon: typeof CircleDot }
> = {
  awaiting: { label: "Awaiting shipment", variant: "secondary", icon: CircleDot },
  shipped: { label: "Shipped", variant: "default", icon: Truck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: XCircle },
};

export default function OrderDetailHeader() {
  const [status, setStatus] = useState<OrderStatus>("awaiting");
  const [savedNote, setSavedNote] = useState(ORDER.initialNote);
  const [note, setNote] = useState(ORDER.initialNote);
  const [saving, setSaving] = useState(false);

  const [shipOpen, setShipOpen] = useState(false);
  const [carrier, setCarrier] = useState("usps");
  const [tracking, setTracking] = useState("");
  const [trackingError, setTrackingError] = useState(false);
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [shipment, setShipment] = useState<{ carrier: string; tracking: string } | null>(null);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("customer");
  const [restock, setRestock] = useState(true);

  const dirty = note !== savedNote;
  const isCancelled = status === "cancelled";
  const isShipped = status === "shipped";
  const meta = STATUS_META[status];
  const StatusIcon = meta.icon;

  function handleSave() {
    if (!dirty || saving) return;
    setSaving(true);
    window.setTimeout(() => {
      setSavedNote(note);
      setSaving(false);
      toast.success("Changes saved", { description: `Order #${ORDER.number} updated.` });
    }, 700);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function handlePrint() {
    toast.success("Packing slip sent to printer", {
      description: `${ORDER.itemCount} items · Order #${ORDER.number}`,
    });
  }

  function openShipDialog() {
    setTracking("");
    setTrackingError(false);
    setShipOpen(true);
  }

  function confirmShipped() {
    if (carrier !== "local" && tracking.trim() === "") {
      setTrackingError(true);
      return;
    }
    const carrierLabel = CARRIERS.find((c) => c.value === carrier)?.label ?? carrier;
    setShipment({ carrier: carrierLabel, tracking: tracking.trim() });
    setStatus("shipped");
    setShipOpen(false);
    toast.success("Order marked as shipped", {
      description: notifyCustomer
        ? `${ORDER.customer} will get a shipping confirmation email.`
        : "The customer was not notified.",
    });
  }

  function confirmCancel() {
    setStatus("cancelled");
    const reason = CANCEL_REASONS.find((r) => r.value === cancelReason)?.label ?? "";
    toast(`Order #${ORDER.number} cancelled`, {
      description: `${reason}${restock ? " · Items returned to stock" : ""}`,
    });
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6">
          <Button variant="ghost" size="sm" className="-ml-2 w-fit text-muted-foreground">
            <ArrowLeft />
            Orders
          </Button>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight">Order #{ORDER.number}</h1>
                <Badge variant={meta.variant} className="gap-1">
                  <StatusIcon className="size-3" aria-hidden />
                  {meta.label}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Check className="size-3" aria-hidden />
                  {ORDER.payment}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Placed {ORDER.placedAt} · {ORDER.channel} · {ORDER.customer} ·{" "}
                {ORDER.itemCount} items · <span className="font-medium text-foreground">{ORDER.total}</span>
              </p>
              {shipment && (
                <p className="text-sm text-muted-foreground">
                  Shipped via {shipment.carrier}
                  {shipment.tracking && (
                    <>
                      {" "}· Tracking <span className="font-mono text-foreground">{shipment.tracking}</span>
                    </>
                  )}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                aria-live="polite"
                className="mr-1 text-sm text-muted-foreground"
              >
                {saving ? "Saving…" : dirty ? "Unsaved changes" : ""}
              </span>
              <Button
                variant="outline"
                onClick={handleSave}
                disabled={!dirty || saving || isCancelled}
                title="Save changes (Ctrl+S)"
              >
                {saving ? <Loader2 className="animate-spin" /> : <Save />}
                Save changes
              </Button>
              <Button variant="outline" onClick={handlePrint}>
                <Printer />
                Print packing slip
              </Button>
              {!isShipped && (
                <Button onClick={openShipDialog} disabled={isCancelled}>
                  <Truck />
                  Mark as shipped
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" aria-label="More order actions">
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel>More actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={isShipped || isCancelled}
                    onSelect={() => setCancelOpen(true)}
                    className="flex-col items-start gap-0.5"
                  >
                    <span className="flex items-center gap-2">
                      <Ban />
                      Cancel order
                    </span>
                    {isShipped && (
                      <span className="pl-6 text-xs text-muted-foreground">
                        Shipped orders can't be cancelled
                      </span>
                    )}
                    {isCancelled && (
                      <span className="pl-6 text-xs text-muted-foreground">
                        This order is already cancelled
                      </span>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Internal note</CardTitle>
            <CardDescription>Only visible to Fernhill staff. Shown on the packing slip.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="order-note" className="sr-only">
              Internal note
            </Label>
            <Textarea
              id="order-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              disabled={isCancelled}
            />
            {isCancelled && (
              <p className="text-sm text-muted-foreground">Cancelled orders can't be edited.</p>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={shipOpen} onOpenChange={setShipOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Mark order #{ORDER.number} as shipped</DialogTitle>
            <DialogDescription>
              Add shipment details so the customer can track their delivery.
            </DialogDescription>
          </DialogHeader>
          <form
            id="ship-form"
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              confirmShipped();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="carrier">Carrier</Label>
              <Select value={carrier} onValueChange={setCarrier}>
                <SelectTrigger id="carrier" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CARRIERS.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tracking">
                Tracking number
                {carrier === "local" && (
                  <span className="font-normal text-muted-foreground"> (optional)</span>
                )}
              </Label>
              <Input
                id="tracking"
                value={tracking}
                onChange={(e) => {
                  setTracking(e.target.value);
                  if (trackingError) setTrackingError(false);
                }}
                placeholder="e.g. 9400 1112 0206 2938 4710 22"
                aria-invalid={trackingError}
                aria-describedby={trackingError ? "tracking-error" : undefined}
                autoFocus
              />
              {trackingError && (
                <p id="tracking-error" className="text-sm text-destructive">
                  Enter a tracking number for this carrier.
                </p>
              )}
            </div>
            <Separator />
            <div className="flex items-start gap-2">
              <Checkbox
                id="notify"
                checked={notifyCustomer}
                onCheckedChange={(v) => setNotifyCustomer(v === true)}
              />
              <div className="grid gap-1 leading-none">
                <Label htmlFor="notify">Email {ORDER.customer} a shipping confirmation</Label>
              </div>
            </div>
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShipOpen(false)}>
              Back
            </Button>
            <Button type="submit" form="ship-form">
              <Truck />
              Mark as shipped
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel order #{ORDER.number}?</AlertDialogTitle>
            <AlertDialogDescription>
              {ORDER.customer} will be refunded {ORDER.total} and notified by email. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cancel-reason">Reason</Label>
              <Select value={cancelReason} onValueChange={setCancelReason}>
                <SelectTrigger id="cancel-reason" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CANCEL_REASONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="restock"
                checked={restock}
                onCheckedChange={(v) => setRestock(v === true)}
              />
              <Label htmlFor="restock">Return {ORDER.itemCount} items to inventory</Label>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep order</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCancel}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Cancel order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
